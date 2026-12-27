#!/usr/bin/env node
import { readFileSync } from 'node:fs'
import { credentials, requestedScopes, UserError } from './auth.mjs'
import { call, safeMessage, stdio } from './client.mjs'

const help = `CommonQuant · sign in on commonquant.ai with your account (18+)
  commonquant login                            Basic MCP access
  commonquant login --sandbox                  Basic access plus private simulations
  commonquant login --scopes sandbox.read      Basic access plus named scopes (comma-separated)
  commonquant status                           Check authorization, omit account details
  commonquant tools [name]                     List tools or print a tool's schema
  commonquant call <name> [json|-]             Pass JSON arguments directly or via stdin
  commonquant mcp                              Serve MCP over stdio
  commonquant logout                           Revoke this device grant and remove local tokens

No broker connection or live orders. Check costs before using metered research.
https://commonquant.ai/auth.md`

const [command, ...args] = process.argv.slice(2)
const auth = credentials()
const print = value => console.log(JSON.stringify(value, null, 2))

async function run() {
  if (command === 'login') {
    const scope = await auth.login(requestedScopes(args), message => console.error(message))
    return print({ connected: true, scope })
  }
  if (command === 'logout' && !args.length) return print({ revoked: await auth.logout() })
  if (command === 'mcp' && !args.length) return stdio(process.stdin, process.stdout, auth)
  if (command === 'status' && !args.length) {
    const session = await auth.session()
    if (!session) return print({ connected: false })
    const result = await call('tools/call', { name: 'get_connection_capabilities', arguments: {} }, session)
    if (result.isError) throw new UserError('The connection check failed. Review Connected assistants.')
    return print({ connected: true, scope: session.scope })
  }
  if (command === 'tools' && args.length <= 1) {
    const session = await auth.session()
    const { tools } = await call('tools/list', {}, session)
    if (!args.length) return print({ signed_in: Boolean(session), tools: tools.map(tool => tool.name) })
    const tool = tools.find(item => item.name === args[0])
    if (!tool) throw new UserError('Tool unavailable for this connection. Check the name, scope and current rollout.')
    return print(tool)
  }
  if (command === 'call' && args.length >= 1 && args.length <= 2) {
    let input
    try { input = JSON.parse(args[1] === '-' ? readFileSync(0, 'utf8') : args[1] ?? '{}') }
    catch { throw new UserError('Expected a JSON object. Use - to read JSON from stdin.') }
    if (!input || Array.isArray(input) || typeof input !== 'object') throw new UserError('Arguments must be a JSON object.')
    const result = await call('tools/call', { name: args[0], arguments: input }, await auth.session())
    if (result.isError) process.exitCode = 1
    return print(result.structuredContent ?? result.content)
  }
  if (command && !['--help', '-h', 'help'].includes(command)) process.exitCode = 2
  console.log(help)
}

run().catch(error => {
  console.error(safeMessage(error))
  process.exitCode = 1
})
