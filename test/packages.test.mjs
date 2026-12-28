import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const read = path => readFileSync(path, 'utf8')
const json = path => JSON.parse(read(path))
test('MCP registry metadata points to the same account server as the plugins', () => {
  const registry = json('server.json')
  const account = json('plugins/commonquant/mcp.json').mcpServers.commonquant
  assert.equal(registry.name, 'ai.commonquant/stock-research')
  assert.equal(registry.websiteUrl, 'https://commonquant.ai/connect')
  assert.match(registry.version, /^\d+\.\d+\.\d+$/)
  assert.ok(registry.description.length <= 100)
  assert.deepEqual(registry.remotes, [{type:'streamable-http',url:account.url}])
})
test('marketplace entries resolve to their declared bundle and fixed host', () => {
  for (const claude of [true, false]) {
    const market = json(claude ? '.claude-plugin/marketplace.json' : '.agents/plugins/marketplace.json')
    assert.equal(market.name, 'commonquant')
    if (!claude) {
      assert.equal(market.interface.displayName, 'CommonQuant by Replikate Labs')
      assert.ok(read('README.md').includes(market.interface.displayName))
    }
    assert.equal(new Set(market.plugins.map(p=>p.name)).size, market.plugins.length)
    for (const plugin of market.plugins) {
      const root = claude ? plugin.source : plugin.source.path
      const pkg = json(join(root, claude ? '.claude-plugin/plugin.json' : 'plugin.json'))
      assert.equal(pkg.name, plugin.name)
      if (!claude) {
        assert.equal(plugin.source.source, 'local')
        assert.equal(root, './plugins/'+plugin.name)
        assert.deepEqual(plugin.policy, {installation:'AVAILABLE',authentication:'ON_INSTALL'})
        assert.equal(plugin.category, 'Finance')
        assert.equal(pkg.extensions['com.openai'].interface.displayName, plugin.name === 'commonquant' ? 'CommonQuant' : 'CommonQuant Company Filings')
      }
      const mcp = json(join(root, claude ? '.mcp.json' : 'mcp.json'))
      const [server] = Object.values(claude ? mcp : mcp.mcpServers)
      const suffix = {'commonquant':'', 'commonquant-filings':'/filings', 'commonquant-research':'/public'}[pkg.name]
      assert.equal(server.url, 'https://commonquant.ai/mcp' + suffix)
      if (claude && pkg.name === 'commonquant') assert.equal(server.oauth.callbackPort,40555)
    }
  }
})
test('the publisher guide links the two Claude plugins and the standalone connector separately', () => {
  const guide = read('README.md')
  const directory = 'https://claude.ai/customize/plugins/id/'
  const suffix = '%40anthropic-plugin-directory?via=directory'
  for (const [label,id] of [
    ['CommonQuant','035b5bae-a706-4c7a-9aa1-4bc4a3f44e56'],
    ['CommonQuant Research','b3281cbc-4852-4cdc-9198-f72b776c24a4'],
  ]) {
    assert.ok(guide.includes('['+label+']('+directory+id+suffix+')'), label)
  }
  assert.ok(guide.includes('(https://claude.ai/directory/commonquant)'))
})
test('the Claude directory keeps its accepted server and Claude Code configures the callback locally', () => {
  const root = 'plugins/commonquant-research'
  const url = 'https://commonquant.ai/mcp/public'
  assert.deepEqual(json(root+'/.mcp.json'), {'commonquant-public':{type:'http',url}})
  const setup = read('README.md')
  assert.ok(setup.includes('claude mcp add --scope user --transport http --callback-port 40555 commonquant-public '+url))
  assert.ok(setup.includes('claude mcp remove --scope user commonquant-public'))
  // The directory supplies install controls. Keep shell commands and raw
  // addresses in the publisher guide, outside this read-only skill.
  for (const file of ['README.md','skills/research/SKILL.md']) {
    assert.doesNotMatch(read(root+'/'+file), /https?:\/\/|```|claude (plugin|mcp) /)
    assert.match(read(root+'/'+file), /sign in/i)
  }
  assert.equal(json(root+'/.claude-plugin/plugin.json').privacyPolicyUrl, 'https://commonquant.ai/privacy')
})
test('Hermes device authorization starts with read-only access to the declared remote', () => {
  const guide = read('README.md').split('## Hermes Agent\n')[1].split('\n## ')[0]
  const {name,version} = json('plugins/commonquant/plugin.json')
  const {url} = json('plugins/commonquant/mcp.json').mcpServers[name]
  assert.ok(version)
  assert.ok(guide.includes(`hermes plugins install 'Replikate-Labs/commonquant-plugins#plugins/${name}' --enable`))
  assert.ok(guide.includes('hermes mcp login '+name+' --flow device'))
  assert.equal(guide.split('```yaml\n')[1].split('\n```')[0], `mcp_servers:
  ${name}:
    url: ${url}
    trust: untrusted
    auth: oauth
    oauth:
      flow: device
      client_id: commonquant-agent
      scope: mcp.read`)
})
test('both Hermes installs request client approval for the actual MCP server', () => {
  for (const name of ['commonquant', 'commonquant-agent']) {
    const root = 'plugins/'+name
    const {servers} = json(root+'/plugin.json').extensions['com.nousresearch.hermes']
    assert.deepEqual(Object.keys(servers), Object.keys(json(root+'/mcp.json').mcpServers))
    assert.equal(servers.commonquant.trust, 'untrusted')
  }
  const {commonquant} = json('plugins/commonquant/plugin.json').extensions['com.nousresearch.hermes'].servers
  assert.deepEqual(commonquant.costs, {
    get_ticker_research: [0,100], read_advanced_analysis: [0,100], unlock_advanced_analysis: [0,100],
    start_deep_research: [0,50], create_options_prediction: [0,100], generate_strategy: [0,3000],
  })
})
test('Hermes skills require a choice of provider and disclose the operator and credit use', () => {
  for (const skill of ['commonquant/skills/commonquant-market-research',
    'commonquant-agent/skills/commonquant-research', 'commonquant-agent/skills/trading-sandbox']) {
    const description = read('plugins/'+skill+'/SKILL.md').match(/^description: (.+)$/m)[1]
    assert.match(description, /^Use only when the user requests CommonQuant or has chosen it/)
    assert.match(description, /Replikate Labs/)
    assert.match(description, /credits/)
    assert.ok(description.length <= 1024)
  }
})
test('the five account review prompts name only basic research tools', () => {
  const {review} = json('plugins/commonquant/plugin.json').extensions['com.openai']
  const cases = review.test_cases.positive
  assert.equal(cases.length, 5)
  assert.deepEqual(review.prompts, cases.map(item => item.prompt))
  assert.deepEqual(new Set(cases.flatMap(item => item.tools_triggered.split(', '))),
    new Set(['get_connection_capabilities','list_market_ideas','get_market_idea','search_instruments','discover_market_opportunities']))
})
test('Hermes and OpenClaw load the same CLI executable and instructions as documented', () => {
  const dir = 'plugins/commonquant-agent'
  const pkg = json('package.json')
  const manifest = json(dir+'/plugin.json')
  const mcp = json(dir+'/mcp.json').mcpServers.commonquant
  assert.equal(manifest.version,pkg.version)
  assert.deepEqual(readFileSync(dir+'/assets/icon.png'), readFileSync('plugins/commonquant/assets/commonquant.png'))
  assert.deepEqual(mcp, {type:'stdio',command:'node',args:['${PLUGIN_ROOT}/bin/commonquant.mjs','mcp']})
  assert.equal(pkg.bin.commonquant,'./'+dir+'/bin/commonquant.mjs')
  assert.ok(statSync(pkg.bin.commonquant).isFile())
  const skill=read(dir+'/skills/trading-sandbox/SKILL.md')
  const claude=read('plugins/commonquant-claude/skills/sandbox/SKILL.md')
  assert.equal(skill.slice(skill.indexOf('1. Ask')),claude.slice(claude.indexOf('1. Ask')))
  for (const name of ['start_agent_sandbox','list_agent_sandboxes','get_agent_sandbox','record_sandbox_decision','sync_paper_trading','stop_agent_sandbox']) {
    assert.ok(skill.includes(name))
  }
})
test('local agents and Claude Code agree on symbol verification and research costs', () => {
  const local = read('plugins/commonquant-agent/skills/commonquant-research/SKILL.md')
  const claude = read('plugins/commonquant-claude/skills/research/SKILL.md')
  const tools = text => text.match(/`[a-z_]+`/g)
  assert.deepEqual(tools(claude), tools(local))
  assert.equal(claude.split('## Follow the evidence')[1], local.split('## Follow the evidence')[1])
  for (const field of ['search_instruments', 'reference_matches', 'next_after_symbol', 'after_symbol', 'get_connection_capabilities', 'credits']) {
    assert.ok(local.includes(field))
  }
})
test('Claude account plugin documents its remote and uses plain language for pagination', () => {
  const root = 'plugins/commonquant-claude'
  const {commonquant} = json(root+'/.mcp.json')
  const guide = read(root+'/README.md')
  assert.ok(guide.includes(commonquant.url))
  assert.ok(guide.includes('journal'))
  assert.ok(guide.includes('portfolio'))
  assert.match(json(root+'/.claude-plugin/plugin.json').version, /^\d+\.\d+\.\d+$/)
  assert.match(read(root+'/skills/research/SKILL.md'), /use `next_after_symbol` as `after_symbol`/)
})
test('Claude discloses the advice boundary in its listing, guide and both skills', () => {
  const root = 'plugins/commonquant-claude'
  const manifest = json(root+'/.claude-plugin/plugin.json')
  const listing = json('.claude-plugin/marketplace.json').plugins.find(p => p.name === manifest.name)
  const guide = read(root+'/README.md')
  assert.equal(listing.description, manifest.description)
  assert.match(manifest.description, /Not financial advice\./)
  assert.match(guide, /^Not financial advice\./m)
  assert.doesNotMatch(guide, /```|claude (plugin|mcp) /)
  for (const name of ['research', 'sandbox']) {
    const skill = read(root+'/skills/'+name+'/SKILL.md')
    assert.match(skill, /^Not financial advice\./m)
    assert.match(skill, /Do not recommend/)
  }
})
