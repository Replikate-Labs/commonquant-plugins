import test from 'node:test'
import assert from 'node:assert/strict'
import { chmod, mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { authorize, credentials, requestedScopes } from '../plugins/commonquant-agent/bin/auth.mjs'
import { advertised, request, stdio } from '../plugins/commonquant-agent/bin/client.mjs'

const handoff = { verification_uri: 'https://commonquant.ai/device', device_code: 'cqd_fixture', user_code: 'TEST-ABCD', expires_in: 600, interval: 5 }
const grant = { scope: 'mcp.read', access_token: 'cqa_fixture', refresh_token: 'cqr_fixture', expires_in: 3600 }
const json = (body, status = 200) => Response.json(body, { status })
const sleep = async () => {}
async function fixture(t) {
  const home = await mkdtemp(join(tmpdir(), 'cq-agent-test-'))
  t.after(() => rm(home, { recursive: true, force: true }))
  return { auth: credentials(home), path: join(home, '.config/commonquant/agent/session.json') }
}

test('sign-in defaults to basic access and never assumes a sandbox grant', () => {
  assert.equal(requestedScopes([]), 'mcp.read')
  assert.equal(requestedScopes(['--sandbox']), 'mcp.read sandbox.read sandbox.manage')
  assert.equal(requestedScopes(['--scopes', 'sandbox.read,mcp.read']), 'mcp.read sandbox.read')
  for (const invalid of [['--all'], ['--scopes'], ['--scopes','a b'], ['--sandbox', 'extra']]) {
    assert.throws(() => requestedScopes(invalid))
  }
})

test('the device flow waits, slows down, shows only the owner code and rejects additional scopes', async t => {
  const delays = []
  const displayed = []
  const next = [
    json(handoff), json({error: 'authorization_pending'}, 400), json({error: 'slow_down'}, 400),
    json(grant), json(handoff), json({...grant, scope: 'mcp.read wallet.read'}),
  ]
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(init.redirect, 'error')
    assert.equal(init.body.get('client_id'), 'commonquant-agent')
    assert.ok(url.startsWith('https://api.commonquant.ai/api/oauth/'))
    return next.shift()
  })
  const result = await authorize('mcp.read', message => displayed.push(message), ms => delays.push(ms))
  assert.equal(result.scope, 'mcp.read')
  assert.deepEqual(delays, [5000, 5000, 10000])
  assert.match(displayed.join(' '), /TEST-ABCD/)
  assert.doesNotMatch(displayed.join(' '), /cqd_|cqa_|cqr_/)
  await assert.rejects(authorize('mcp.read', () => {}, sleep), /verify the grant/)
})

test('declined, expired or unexpected device endpoints do not leave credentials', async t => {
  const {auth, path} = await fixture(t)
  const responses = [json(handoff), json({error:'access_denied'}, 400),
    json(handoff), json({error:'expired_token'}, 400), json({...handoff, verification_uri:'https://example.com/device'})]
  t.mock.method(globalThis,'fetch',async () => responses.shift())
  for (const reason of [/declined/, /expired/, /unavailable/]) {
    await assert.rejects(auth.login('mcp.read', () => {}, sleep), reason)
    await assert.rejects(stat(path), {code:'ENOENT'})
  }
})

test('parallel reads share one refresh and a failed revocation remains recoverable', async t => {
  const { auth, path } = await fixture(t)
  let refreshes = 0
  let revokes = 0
  t.mock.method(globalThis, 'fetch', async (url, {body}) => {
    if (url.endsWith('device_authorization')) return json(handoff)
    if (url.endsWith('revoke')) {
      assert.equal(body.get('token'),'cqr_new')
      return ++revokes > 1 ? new Response('') : json({error:'unavailable'},503)
    }
    if (body.get('grant_type') === 'refresh_token') {
      assert.equal(body.get('refresh_token'), grant.refresh_token)
      refreshes++
      return json({...grant, access_token:'cqa_new', refresh_token:'cqr_new'})
    }
    return json({...grant, expires_in: 20})
  })
  assert.equal(await auth.login('mcp.read', () => {}, sleep), 'mcp.read')
  await assert.rejects(auth.login('mcp.read', () => {}, sleep), /Already connected/)
  if (process.getuid) assert.equal((await stat(path)).mode & 0o777, 0o600)
  const sessions = await Promise.all([auth.session(), auth.session()])
  assert.equal(refreshes,1)
  assert.deepEqual(sessions.map(s=>s.access), ['cqa_new','cqa_new'])
  assert.ok(!(await readFile(path, 'utf8')).includes('cqr_fixture'))
  if (process.getuid) {
    await chmod(path,0o644)
    await assert.rejects(auth.session(),/storage must be private/)
    await chmod(path,0o600)
  }
  await assert.rejects(auth.logout(), /Could not revoke/)
  assert.ok(await auth.session())
  assert.equal(await auth.logout(),true)
  assert.equal(await auth.session(),null)
})

test('signed-in discovery requires all scopes on the advertised tool', () => {
  const read = {name:'read', securitySchemes:[{type:'oauth2',scopes:['mcp.read']}]}
  const start = {name:'start',_meta:{securitySchemes:[{type:'oauth2',scopes:['mcp.read','sandbox.read','sandbox.manage']}]}}
  const tools = [read, start, {name:'missing'}]
  assert.deepEqual(advertised(tools,null),tools)
  assert.deepEqual(advertised(tools,{scope:'mcp.read sandbox.read'}),[read])
  assert.deepEqual(advertised(tools,{scope:requestedScopes(['--sandbox'])}),[read,start])
})

test('stdio keeps notifications silent, never sends an anonymous action and hides internal errors', async t => {
  const output = []
  const sends = []
  const rpc = (id,method) => JSON.stringify({jsonrpc:'2.0',id,method})
  const input = ['{invalid', rpc(undefined,'notifications/initialized'),rpc(1,'tools/call'),
    rpc(2,'resources/read'),rpc(3,'login'),rpc(4,'tools/list'),rpc(undefined,'tools/call')]
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    sends.push(JSON.parse(init.body).method)
    if (sends.length === 1) return new Response(null, {status:202})
    throw new Error('cqa_fixture')
  })
  await stdio(Readable.from([input.join('\n')]), {write: value => output.push(value)}, {session:async()=>null})
  assert.deepEqual(sends,['notifications/initialized','tools/list'])
  assert.deepEqual(output.map(s => JSON.parse(s).id), [null,1,2,3,4])
  assert.doesNotMatch(output.join(''), /cqa_fixture/)
})

test('stateless MCP forwards one confirmed call, preserves keys and refuses redirects', async t => {
  const message = {jsonrpc:'2.0',id:'same',method:'tools/call',params:{name:'test',arguments:{idempotency_key:'same-key',user_confirmed:true}}}
  let count = 0
  t.mock.method(globalThis,'fetch',async (url,init) => {
    count++
    assert.equal(url,'https://commonquant.ai/mcp')
    assert.equal(init.headers.authorization,'Bearer cqa_fixture')
    assert.equal(init.redirect,'error')
    assert.deepEqual(JSON.parse(init.body), message)
    return json({jsonrpc:'2.0',id:'same',result:{content:[{type:'text',text:'{"version":2}'}],structuredContent:{version:2}}})
  })
  assert.equal((await request(message, {access:grant.access_token})).result.structuredContent.version,2)
  assert.equal(count,1)
})

test('empty or conflicting tool replies never look successful or trigger a second call', async t => {
  const rpc = {jsonrpc:'2.0', id:1, method:'tools/call', params:{name:'record_sandbox_decision',arguments:{}}}
  const session = {access:grant.access_token,scope:requestedScopes(['--sandbox'])}
  const content = [{type:'text',text:'{"version":2}'}]
  const error = {code:-32602, message:'Check the arguments'}
  const invalid = [
    {result:{}}, {result:[]}, {result:'ok'}, {result:{content:[]}},
    {result:{content:[{type:'text',text:2}]}}, {result:{content:[...content,null]}},
    {result:{content,isError:'false'}}, {result:{content,structuredContent:[]}},
    {result:{content,structuredContent:{version:2},isError:true}},
    {error,result:{content}}, {error:{code:'invalid'}}, {},
  ]
  let reply, calls = 0
  t.mock.method(globalThis,'fetch',async () => {
    calls++
    return json({jsonrpc:'2.0', id:1, ...reply})
  })
  for (const item of invalid) {
    reply = item
    await assert.rejects(request(rpc,session), /Invalid MCP/, JSON.stringify(item))
  }
  assert.equal(calls,invalid.length)
  reply = {error}
  assert.deepEqual((await request(rpc,session)).error,error)
  reply = {result:{content,isError:false}}
  assert.deepEqual((await request(rpc,session)).result,reply.result)
})

test('only a matching live grant confirms the local connection, regardless of scope order', async t => {
  const rpc = {jsonrpc:'2.0', id:1, method:'tools/call', params:{name:'get_connection_capabilities',arguments:{}}}
  const session = {access:grant.access_token,scope:requestedScopes(['--sandbox'])}
  let approved_scopes
  t.mock.method(globalThis,'fetch',async () => {
    const payload = {approved_scopes}
    const content = [{type:'text',text:JSON.stringify(payload)}]
    return json({jsonrpc:'2.0', id:1, result:{content,structuredContent:payload}})
  })
  const expected = session.scope.split(' ')
  for (const scopes of [undefined, 'mcp.read', ['mcp.read'], [...expected,'wallet.read'], ['mcp.read','sandbox.read','sandbox.read']]) {
    approved_scopes = scopes
    await assert.rejects(request(rpc,session), /Connected assistants/)
  }
  approved_scopes = [...expected].reverse()
  assert.deepEqual((await request(rpc,session)).result.structuredContent.approved_scopes,approved_scopes)
})

test('stdio preserves a denied call and its challenge but hides a malformed reply', async t => {
  const denied = {isError:true, content:[{type:'text',text:'Permission required'}], _meta:{'mcp/www_authenticate':['Bearer']}}
  const output = []
  const rpc = id => JSON.stringify({jsonrpc:'2.0',id,method:'tools/call',params:{name:'get_agent_sandbox',arguments:{}}})
  const auth = {session:async()=>({access:grant.access_token,scope:'mcp.read'})}
  let calls = 0
  t.mock.method(globalThis,'fetch',async () => {
    calls++
    if (calls === 3) return json({error:'private diagnostic'},403)
    return json({jsonrpc:'2.0',id:calls,result:calls === 1 ? denied : {detail:'private diagnostic'}})
  })
  await stdio(Readable.from([[1,2,3].map(rpc).join('\n')]),{write:s=>output.push(JSON.parse(s))},auth)
  assert.equal(calls,3)
  assert.equal(output.length,3)
  assert.deepEqual(output[0].result,denied)
  assert.match(output[1].error.message,/original key/)
  assert.match(output[2].error.message,/permissions/)
  assert.doesNotMatch(JSON.stringify(output),/private diagnostic|cqa_fixture/)
})
