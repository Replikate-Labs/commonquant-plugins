# CommonQuant for Hermes Agent, OpenClaw and the terminal

Use your own assistant to check a published market idea or try a trading rule
with virtual cash. The plugin includes research and simulation skills and a local MCP adapter. It
sends requests to the CommonQuant account server over HTTPS. No brokerage or
live orders. Requires Node.js 22+ and a CommonQuant account (18+).

## Sign in once on this computer

Review the [source](https://github.com/Replikate-Labs/commonquant-plugins).
Install the CLI with npm from the publisher's production branch.

```sh
curl -fL https://github.com/Replikate-Labs/commonquant-plugins/archive/refs/heads/production.tar.gz -o commonquant-plugins.tar.gz
npm install -g --ignore-scripts ./commonquant-plugins.tar.gz
commonquant login
commonquant status
commonquant tools
commonquant call search_instruments '{"query":"SPY","limit":3}'
commonquant call list_market_ideas '{"limit":3}'
```

Enter the short code only at [CommonQuant](https://commonquant.ai/device).
Read the requested permissions there. Never paste the code into a chat.
The default permission is `mcp.read`. Use `commonquant tools get_market_idea`
to inspect an input schema. Use `commonquant call TOOL -` to pass private JSON
via standard input and keep it out of shell history.

`commonquant status` checks that the permissions saved on this computer match
the ones CommonQuant reports for this connection. If it can't verify them,
review [Connected assistants](https://commonquant.ai/settings/connected-assistants).
An incomplete reply to a change leaves the outcome uncertain. Check the
current record or journal first. If a retry is needed, keep the original
inputs and request key.

The CLI and plugin use the same account when run by the same OS user. Tokens
are stored at `~/.config/commonquant/agent/session.json`, with owner-only permissions
on macOS and Linux. Use a private OS account. A shared computer or gateway
must isolate each person's home directory. The server receives your tool
arguments and the assistant sees returned results. Only grant permissions
you intend the agent to use. Some additional research tools use credits.

## Choose one installation

### Hermes Agent

Use Hermes 1.1.1 or later. Review the source before enabling.

```sh
hermes plugins install Replikate-Labs/commonquant-plugins#plugins/commonquant-agent --enable
hermes plugins list
```

Start a new session. Look for the trading-sandbox skill and the CommonQuant
tools. The plugin asks Hermes for approval before tool use by default.
Choose a one-time approval for a single request. A remembered approval or a
local override can suppress prompts. The CLI filters the list by your access.
For credit estimates in Hermes prompts, use the [direct connection](https://github.com/Replikate-Labs/commonquant-plugins#hermes-agent)
instead of the CLI plugin. Keep one installation. To remove this package,
use `hermes plugins uninstall commonquant-agent`.

### OpenClaw

For a current release with Agent Plugins v1, review the local package installed
by npm above. This command accepts the package's skill and stdio server.
The force option confirms the local source and replaces a previous installation
with the same ID. Check existing installations first.

```sh
openclaw plugins list
openclaw plugins install --force --accept-capabilities "$(npm root -g)/@replikate-labs/commonquant/plugins/commonquant-agent"
openclaw plugins inspect commonquant-agent
```

Restart your gateway and start a new conversation. To remove the plugin, use
`openclaw plugins uninstall commonquant-agent`.

For **MCP only**, skip the plugin and run `openclaw mcp add commonquant --command commonquant --arg mcp`,
then `openclaw mcp probe commonquant`. If your build has only `mcp set`,
use `openclaw mcp set commonquant '{"command":"commonquant","args":["mcp"]}'`.
Keep the CLI on the gateway's PATH. Use `openclaw mcp unset commonquant`
to remove the standalone entry.

### Other agents with standard input and output

Run `commonquant mcp` as a local command. Use the following server entry.

```json
{ "mcpServers": { "commonquant": { "command": "commonquant", "args": ["mcp"] } } }
```

## Check a symbol

Ask “Use CommonQuant to look up SPY. Check the exact symbol, show any
directory-only matches separately and tell me whether you checked a price.”
The search can also match names containing those letters. It uses no credits
or action units. Neither a listing nor a research page confirms a live price.
See the [worked example](https://commonquant.ai/blog/check-stock-symbols-in-chatgpt).

## Test an agent

Check `commonquant call get_connection_capabilities` first. When sandbox.read
and sandbox.manage are available, reconnect to approve simulation access.

```sh
commonquant logout
commonquant login --sandbox
commonquant tools start_agent_sandbox
```

Restart the agent to reload permissions. Ask “Replay SPY from 3 to 31 March
2025. Start with $10,000 in virtual cash. Use a 5 basis point fee and 5 basis
points of slippage. Show me only the starting information and ask for my
decision before advancing.” Then compare profit or loss and drawdown to
buying and holding. Prices can be revised. A model may know later events.
Dividends, taxes and interest are excluded. Results are hypothetical.

`commonquant logout` revokes this grant across local clients and removes the
local tokens. To remove the CLI, run `npm uninstall -g @replikate-labs/commonquant`.
You can also [review or revoke access on the website](https://commonquant.ai/settings/connected-assistants).

[Help](https://commonquant.ai/docs/mcp) · [Scopes](https://commonquant.ai/auth.md) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)
