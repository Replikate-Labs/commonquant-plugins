import { createInterface } from 'node:readline'
import { UserError } from './auth.mjs'

const address = 'https://commonquant.ai/mcp'
const setup = 'Sign in in your terminal with commonquant login. Never paste credentials in chat.'
const discovery = new Set(['initialize', 'notifications/initialized', 'ping', 'tools/list'])
const methods = new Set([...discovery, 'tools/call', 'resources/list', 'resources/templates/list', 'resources/read'])

export function advertised(tools, session) {
  if (!session) return tools
  const scopes = new Set(session.scope.split(' '))
  return tools.filter(tool => (tool.securitySchemes ?? tool._meta?.securitySchemes ?? []).some(
    rule => rule.type === 'oauth2' && rule.scopes?.every(scope => scopes.has(scope))
  ))
}

export function safeMessage(error) {
  return error instanceof UserError ? error.message : 'Could not verify the CommonQuant response. For a write, check the result before retrying with the original key.'
}

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)

function checkToolResult(result, name, session) {
  // CommonQuant sends text for every tool, with structured data only on success.
  const { content, structuredContent, isError } = result
  if (!Array.isArray(content) || !content.length ||
      !content.every(block => block?.type === 'text' && typeof block.text === 'string' && block.text.trim()) ||
      (isError !== undefined && typeof isError !== 'boolean') ||
      (structuredContent !== undefined && (isError || !isObject(structuredContent)))) {
    throw new Error('Invalid MCP tool result')
  }
  if (isError || name !== 'get_connection_capabilities') return
  const approved = structuredContent?.approved_scopes
  const expected = session.scope.split(' ')
  if (!Array.isArray(approved) || !approved.includes('mcp.read') ||
      approved.length !== expected.length || !expected.every(scope => approved.includes(scope))) {
    throw new UserError('Could not verify the permissions for this sign-in. Check Connected assistants.')
  }
}

export async function request(message, session) {
  if (!session && !discovery.has(message.method)) throw new UserError(setup)
  const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }
  if (session) headers.authorization = 'Bearer ' + session.access
  const response = await fetch(address, {
    method: 'POST', redirect: 'error', headers,
    signal: AbortSignal.timeout(120000), body: JSON.stringify(message),
  })
  if (response.status === 401) throw new UserError('Grant unavailable. Check Connected assistants. Run commonquant logout, then sign in again.')
  if (response.status === 403) throw new UserError('Review the permissions for this tool and reconnect with the required scopes.')
  if (response.status === 429) throw new UserError('CommonQuant rate limit reached. Try again later.')
  if (!response.ok) throw new Error('MCP request failed')
  if (message.id === undefined) return
  const data = await response.json()
  if (data?.jsonrpc !== '2.0' || data.id !== message.id) throw new Error('Invalid MCP response')
  if ('error' in data) {
    if ('result' in data || !Number.isInteger(data.error?.code) || typeof data.error.message !== 'string') {
      throw new Error('Invalid MCP error')
    }
    return data
  }
  if (!isObject(data.result)) throw new Error('Invalid MCP result')
  if (message.method === 'tools/call') checkToolResult(data.result, message.params?.name, session)
  if (message.method === 'tools/list') {
    if (!Array.isArray(data.result.tools)) throw new Error('Invalid MCP list')
    data.result.tools = advertised(data.result.tools, session)
  }
  return data
}

// CommonQuant's streamable HTTP endpoint is stateless and returns JSON.
// Never retry calls or expose tokens, raw exception bodies or login flows to the model.
export async function stdio(input, output, auth) {
  const send = value => output.write(JSON.stringify(value) + '\n')
  const fail = (id, code, message) => send({ jsonrpc: '2.0', id, error: { code, message } })
  for await (const line of createInterface({ input, crlfDelay: Infinity })) {
    let rpc
    try { rpc = JSON.parse(line) }
    catch { fail(null, -32700, 'Invalid JSON'); continue }
    if (rpc?.jsonrpc !== '2.0' || typeof rpc.method !== 'string' ||
        (rpc.id !== undefined && typeof rpc.id !== 'string' && !Number.isSafeInteger(rpc.id))) {
      fail(null, -32600, 'Invalid request')
      continue
    }
    if (rpc.id === undefined && !rpc.method.startsWith('notifications/')) continue
    if (!methods.has(rpc.method)) {
      if (rpc.id !== undefined) fail(rpc.id, -32601, 'Unsupported method')
      continue
    }
    try {
      const result = await request(rpc, await auth.session())
      if (result) send(result)
    } catch (error) {
      if (rpc.id !== undefined) fail(rpc.id, -32000, safeMessage(error))
    }
  }
}

export async function call(method, params, session) {
  const response = await request({ jsonrpc: '2.0', id: 1, method, params }, session)
  if (response.error) throw new UserError('MCP request failed (' + response.error.code + '). Check the tool name and input with commonquant tools.')
  return response.result
}
