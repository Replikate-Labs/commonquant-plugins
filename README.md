# CommonQuant plugins

Use your own assistant to check a published market idea, compare sources and test a decision with virtual cash where available. CommonQuant handles research and simulation. It cannot access a broker or place a real order.

| Host | Start here |
| --- | --- |
| Claude | [CommonQuant community connector](https://claude.ai/directory/commonquant) or [published research plugin](https://claude.ai/customize/plugins/id/b3281cbc-4852-4cdc-9198-f72b776c24a4%40anthropic-plugin-directory?via=directory) |
| ChatGPT | [Custom MCP setup on the web](https://commonquant.ai/connect/setup?platform=chatgpt) for eligible workspaces |
| Codex CLI and ChatGPT desktop | [Account plugin](#codex--connected-research) or [Company Filings](#codex--company-filings) |
| Claude Code | [Account plugin](./plugins/commonquant-claude) or [published research only](./plugins/commonquant-research) |
| Hermes Agent, OpenClaw, other agents and CLI | [Install and sign in](./plugins/commonquant-agent) |
| Other MCP clients | Search the [official MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers/ai.commonquant%2Fstock-research/versions/latest) for `ai.commonquant/stock-research`, or use `https://commonquant.ai/mcp` with Streamable HTTP and OAuth. |

This is Replikate Labs' publisher-maintained marketplace. A direct install is separate from provider directory review. Pick one connection per server. All tool calls require sign-in with a CommonQuant account (18+). [Compare connection options](https://commonquant.ai/connect).

Check the [registry entry](./server.json) against the [live server card](https://commonquant.ai/.well-known/mcp/server-card.json) before connecting. Ask the assistant to list its available CommonQuant tools first. Existing connections keep their approved permissions.

## Claude Code · Connected research

```sh
claude plugin marketplace add Replikate-Labs/commonquant-plugins
claude plugin install commonquant@commonquant
```

Restart Claude Code. Use `/mcp` to connect CommonQuant in your browser. Keep port 40555 available. If the marketplace is already installed, run `claude plugin marketplace update commonquant` in place of the first command. Try “Check what CommonQuant can do here. Start no research.” [Permissions and simulation guide](./plugins/commonquant-claude).

## Claude Code · Public research

The [CommonQuant Research plugin](./plugins/commonquant-research) adds a research skill and four read-only tools. Sign in with a free CommonQuant account (18+) and approve read-only access to published research. The address is `https://commonquant.ai/mcp/public`. This connection cannot spend credits, see balances or read your portfolio.

```sh
claude plugin marketplace add Replikate-Labs/commonquant-plugins
claude plugin install commonquant-research@commonquant
claude mcp list
```

Restart Claude Code. Open `/mcp`, choose the CommonQuant server and authenticate in the browser. Keep port 40555 free while signing in. Earlier installations need to reconnect. Try “Read a recent CommonQuant market idea. Show its date, a source link and one limitation.” See the [public tool reference](https://commonquant.ai/docs/public-research-mcp.md). For personal research, use the [Claude connector](https://claude.ai/directory/commonquant).

## Codex · Connected research

The [CommonQuant plugin](./plugins/commonquant) requires a CommonQuant account (18+), adds a research skill and connects to `https://commonquant.ai/mcp`. Use the approved local callback port for sign-in.

```sh
codex plugin marketplace add Replikate-Labs/commonquant-plugins
codex plugin add commonquant@commonquant
codex mcp login commonquant -c mcp_oauth_callback_port=40555
codex mcp list
```

Review permissions on CommonQuant, then start a fresh Codex session. Try “Use CommonQuant to check my connection. Report only whether I’m signed in. Do not start research.” Keep the callback port free during sign-in. Use one installation per server to avoid duplicate tools.

In the ChatGPT desktop app, restart after installing with Codex. In the Plugins Directory, choose **CommonQuant by Replikate Labs** and look for **CommonQuant**. This is a [local marketplace](https://developers.openai.com/plugins/build/plugins) for supported Codex clients. For approval of simulations without portfolio access or paid research, see [sandbox login](./plugins/commonquant#try-a-trading-rule-with-virtual-cash).

## Codex · Company Filings

To compare annual figures from SEC records, choose [Company Filings](https://commonquant.ai/docs/company-filings). Use a free CommonQuant account (18+). This plugin can read filings only. It cannot see your portfolio or spend credits.

If you already added the CommonQuant marketplace, run `codex plugin marketplace upgrade commonquant` in place of the first line. If the filings server already appears in `codex mcp list`, use that connection instead of installing another copy.

```sh
codex plugin marketplace add Replikate-Labs/commonquant-plugins
codex plugin add commonquant-filings@commonquant
codex mcp login commonquant-filings -c mcp_oauth_callback_port=40555 --scopes filings.read
codex mcp list
```

Approve only `filings.read` on CommonQuant. Leave port 40555 free until sign-in finishes. Start a new session and ask “Which sectors can I compare?” Then try “Compare annual revenue for two Energy companies. Show fiscal years, currencies and SEC sources.”

To remove this plugin, run `codex plugin remove commonquant-filings@commonquant`. You can also [revoke the connection](https://commonquant.ai/settings/connected-assistants).

## Privacy and controls

Do not paste passwords, access keys or verification codes into chat. Account tools depend on the permissions you grant and your current plan. Starting new research may use your research allowance or credits. [Review or revoke account access](https://commonquant.ai/settings/connected-assistants).

To uninstall, run `claude plugin uninstall commonquant-research@commonquant` or `codex plugin remove commonquant@commonquant` in the relevant client. Revoke account access separately if needed.

Information is provided for research. Check the dates, coverage and original sources. CommonQuant does not execute trades or provide personalized financial advice.

[Setup](https://commonquant.ai/connect/advanced) · [Support](https://commonquant.ai/docs/mcp) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)

© Replikate Labs Pte. Ltd. All rights reserved.
