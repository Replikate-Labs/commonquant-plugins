import { randomUUID } from 'node:crypto'
import { lstat, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const client = 'commonquant-agent'
const server = 'https://api.commonquant.ai/api/oauth/'
const verification = 'https://commonquant.ai/device'

export class UserError extends Error {}

export function requestedScopes(args) {
  if (!args.length) return 'mcp.read'
  if (args.length === 1 && args[0] === '--sandbox') return 'mcp.read sandbox.read sandbox.manage'
  if (args.length !== 2 || args[0] !== '--scopes' || !/^[a-z.]+(,[a-z.]+)*$/.test(args[1])) {
    throw new UserError('Use login, login --sandbox or login --scopes sandbox.read,wallet.read.')
  }
  return [...new Set(['mcp.read', ...args[1].split(',')])].join(' ')
}

async function post(endpoint, body) {
  const response = await fetch(server + endpoint, {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(15000),
    body: new URLSearchParams({ client_id: client, ...body }),
  })
  if (endpoint === 'revoke') {
    if (!response.ok) throw new UserError('Could not revoke the connection. Retry logout or revoke it in Connected assistants.')
    return
  }
  const result = await response.json()
  if (!response.ok && !result.error) throw new UserError('CommonQuant could not complete sign-in. Try again later.')
  return result
}

function verified(result, scope) {
  const granted = new Set(result.scope?.split(' ') ?? [])
  const requested = scope.split(' ')
  if (requested.length !== granted.size || requested.some(s => !granted.has(s)) ||
      !/^cqa_[A-Za-z0-9_-]+$/.test(result.access_token) || !/^cqr_[A-Za-z0-9_-]+$/.test(result.refresh_token) ||
      !Number.isSafeInteger(result.expires_in) || result.expires_in <= 0) {
    throw new UserError('Could not verify the grant. Review connected assistants on CommonQuant, then sign in again.')
  }
  return { access: result.access_token, refresh: result.refresh_token, scope, expires: Date.now() + result.expires_in * 1000 }
}

export async function authorize(scope, display, sleep = wait) {
  const data = await post('device_authorization', { scope })
  if (data.verification_uri !== verification || !/^[A-Z0-9-]{6,16}$/.test(data.user_code) ||
      !data.device_code?.startsWith('cqd_') || !Number.isSafeInteger(data.expires_in) || !Number.isSafeInteger(data.interval)) {
    throw new UserError('Sign-in unavailable. Verify the requested permissions are supported.')
  }
  display('Open ' + verification + ' and enter ' + data.user_code + '. Review ' + scope + ' before approving. Keep this code out of chat.')
  const expires = Date.now() + data.expires_in * 1000
  let delay = Math.max(5, data.interval)
  while (Date.now() + delay * 1000 < expires) {
    await sleep(delay * 1000)
    if (Date.now() >= expires) break
    const result = await post('token', {
      grant_type: 'urn:ietf:params:oauth:grant-type:device_code', device_code: data.device_code,
    })
    if (result.error === 'authorization_pending') continue
    if (result.error === 'slow_down') { delay += 5; continue }
    if (result.error === 'access_denied') throw new UserError('Sign-in declined.')
    if (result.error === 'expired_token') break
    if (result.error) throw new UserError('Sign-in failed. Run commonquant login to try again.')
    return verified(result, scope)
  }
  throw new UserError('Code expired. Run commonquant login again.')
}

// Hermes, OpenClaw and the CLI share a grant for this OS user. Serialize
// rotations across processes, re-reading after acquiring the lock.
export function credentials(home = homedir()) {
  const directory = join(home, '.config', 'commonquant', 'agent')
  const path = join(directory, 'session.json')
  const lock = join(directory, '.lock')

  async function check(file, isDir) {
    const stat = await lstat(file)
    if (!(isDir ? stat.isDirectory() : stat.isFile()) ||
        (process.getuid && (stat.uid !== process.getuid() || stat.mode & 0o077))) {
      throw new UserError('CommonQuant storage must be private to the current user. Check permissions for ' + file)
    }
  }

  async function load() {
    try {
      await check(directory, true)
      await check(path, false)
      return JSON.parse(await readFile(path, 'utf8'))
    } catch (e) {
      if (e.code === 'ENOENT') return null
      throw e
    }
  }

  async function locked(fn) {
    await mkdir(directory, { mode: 0o700, recursive: true })
    await check(directory, true)
    for (let n = 0; ; n++) {
      try {
        await writeFile(lock, String(process.pid), { flag: 'wx', mode: 0o600 })
        break
      } catch (e) {
        if (e.code !== 'EEXIST') throw e
        if (n >= 170) throw new UserError('A login or refresh is in progress. Check ' + lock + ' if it persists after the process exits.')
        await wait(100)
      }
    }
    try { return await fn(await load()) }
    finally { await unlink(lock) }
  }

  async function save(data) {
    const tmp = path + '.' + randomUUID()
    try {
      await writeFile(tmp, JSON.stringify(data), { mode: 0o600, flag: 'wx' })
      await rename(tmp, path)
    } finally { await unlink(tmp).catch(() => {}) }
    return data
  }

  return {
    async login(scope, display, sleep) {
      if (await load()) throw new UserError('Already connected. Use commonquant logout before changing accounts or permissions.')
      const data = await authorize(scope, display, sleep)
      return locked(async existing => {
        if (existing) {
          await post('revoke', { token: data.refresh })
          throw new UserError('Another login completed first. Kept the existing connection.')
        }
        await save(data)
        return data.scope
      })
    },
    async session() {
      const session = await load()
      if (!session || session.expires > Date.now() + 60000) return session
      return locked(async current => {
        if (!current || current.expires > Date.now() + 60000) return current
        const result = await post('token', { grant_type: 'refresh_token', refresh_token: current.refresh })
        if (result.error) throw new UserError('Connection expired. Run commonquant logout, then sign in again.')
        return save(verified(result, current.scope))
      })
    },
    async logout() {
      return locked(async current => {
        if (!current) return false
        await post('revoke', { token: current.refresh })
        await unlink(path)
        return true
      })
    },
  }
}
