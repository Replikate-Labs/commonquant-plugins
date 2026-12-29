# CommonQuant plugins

Use your own assistant to check a published market idea, compare sources and test a decision with virtual cash where available. CommonQuant handles research and simulation. It cannot access a broker or place a real order.

| Host | Start here |
| --- | --- |
| Claude and Cowork | [CommonQuant](https://claude.ai/customize/plugins/id/035b5bae-a706-4c7a-9aa1-4bc4a3f44e56%40anthropic-plugin-directory?via=directory) for research and sandbox skills, or [CommonQuant Research](https://claude.ai/customize/plugins/id/b3281cbc-4852-4cdc-9198-f72b776c24a4%40anthropic-plugin-directory?via=directory) for published research only |
| ChatGPT | [Custom MCP setup on the web](https://commonquant.ai/connect/setup?platform=chatgpt) or [import for a team](#chatgpt-workspaces) in eligible workspaces |
| Codex CLI and ChatGPT desktop | [Account plugin](#codex--connected-research) or [Company Filings](#codex--company-filings) |
| Claude Code | [Account plugin](#claude-code--connected-research) or [published research only](#claude-code--public-research) |
| Hermes Agent | [Connect with device sign-in](#hermes-agent) |
| OpenClaw, other agents and CLI | [Install and sign in](./plugins/commonquant-agent) |
| Other MCP clients | Search the [official MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers/ai.commonquant%2Fstock-research/versions/latest) for `ai.commonquant/stock-research`, or use `https://commonquant.ai/mcp` with Streamable HTTP and OAuth. |
| Already connected | [Add just the trading sandbox or research skill](#standalone-agent-skills) |

Both plugins are listed as Community in Claude’s directory. Choose the account plugin or the [standalone CommonQuant connector](https://claude.ai/directory/commonquant) for account access. They use the same server, but clients can show different tools. The plugin adds research and sandbox skills.

Replikate Labs maintains this marketplace. All tool calls require sign-in with a CommonQuant account (18+). [Compare connection options](https://commonquant.ai/connect).

Check the [registry entry](./server.json) against the [live server card](https://commonquant.ai/.well-known/mcp/server-card.json) before connecting. Existing connections keep their approved permissions.

For the CLI and agents that use it, run `commonquant status` after sign-in. Version 1.1.2 checks the local permissions against the server. If they differ, [review your connections](https://commonquant.ai/settings/connected-assistants) before trying a tool again.

## Check sandbox access

Before a [historical replay or paper trade](https://commonquant.ai/agent-sandbox), try this in a new chat with the account connection.

> Can you see `start_agent_sandbox` and `sync_paper_trading` in your tools? Call only `get_connection_capabilities`. Does `approved_scopes` include `sandbox.read` and `sandbox.manage`? If you can’t check, say so. Do not start a run.

- **Missing tools?** Refresh the client’s tool list and start a new chat.
- **Missing permissions?** [Review your connection](https://commonquant.ai/settings/connected-assistants). When reconnecting, choose **Sandbox only** if offered. Installing a skill cannot grant access.

## Claude Code · Connected research

Not financial advice. Use the research and sandbox skills to check evidence and test your own rules with virtual cash.

With Claude Code 2.1.292 or later, [install in one command](https://code.claude.com/docs/en/discover-plugins#add-a-marketplace-and-install-in-one-command).

```sh
claude plugin install commonquant --marketplace Replikate-Labs/commonquant-plugins
```

Restart Claude Code. Use `/mcp` to connect CommonQuant in your browser. Keep port 40555 available. Try “Check what CommonQuant can do here. Start no research.” [Permissions and simulation guide](./plugins/commonquant-claude).

To disconnect, [revoke access](https://commonquant.ai/settings/connected-assistants). To remove the plugin, run `claude plugin uninstall commonquant@commonquant`.

## Claude Code · Public research

The [CommonQuant Research plugin](./plugins/commonquant-research) adds a research skill and four read-only tools. Sign in with a free CommonQuant account (18+) and approve read-only access to published research. The address is `https://commonquant.ai/mcp/public`. This connection cannot spend credits, see balances or read your portfolio.

```sh
claude plugin install commonquant-research --marketplace Replikate-Labs/commonquant-plugins
claude mcp add --scope user --transport http --callback-port 40555 commonquant-public https://commonquant.ai/mcp/public
```

The second command sets the [fixed sign-in port](https://code.claude.com/docs/en/mcp#use-a-fixed-oauth-callback-port) for Claude Code on this computer. Claude Code uses this user setting for the same URL as the plugin. Keep port 40555 free while signing in. Restart Claude Code, open `/mcp`, choose `commonquant-public` and approve only `publications.read`. To remove the setting, run `claude mcp remove --scope user commonquant-public`.

Try “Read a recent CommonQuant market idea. Show its date, a source link and one limitation.” See the [public tool reference](https://commonquant.ai/docs/public-research-mcp.md). For personal research, use the [Claude connector](https://claude.ai/directory/commonquant).

On earlier Claude Code versions, run `claude plugin marketplace add Replikate-Labs/commonquant-plugins` once. Then run `claude plugin install commonquant@commonquant` for connected research or `claude plugin install commonquant-research@commonquant` for public research. To update, run `claude plugin marketplace update commonquant` followed by `claude plugin update` with the same plugin name and `@commonquant` suffix.

## ChatGPT workspaces

Workspace admins with [marketplace imports](https://learn.chatgpt.com/docs/enterprise/plugin-management) can open **Admin → Plugins → Add → Import marketplace**. Enter `https://github.com/Replikate-Labs/commonquant-plugins` as the source. Leave **Path** empty. Choose `production` for updates or pin a reviewed commit. Review each imported plugin and set its installation policy.

ChatGPT may mark an imported MCP plugin **Desktop only**. For web access, use [custom MCP setup](https://commonquant.ai/connect/setup?platform=chatgpt) where available. Each person approves their own account connection.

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

## Hermes Agent

Hermes can manage sign-in itself. This setup uses the [portable plugin](./plugins/commonquant) and requires Hermes 1.1.1 or later with MCP support. If you already use [the local CLI adapter](./plugins/commonquant-agent), keep one installation.

The direct plugin asks Hermes for approval by default, including for reads. Choose **Once** to approve a single call. Prior approvals or an explicit trust override in your profile can suppress later prompts. For an existing unpinned install, run `hermes plugins update commonquant` and start a new session.

1. Run `hermes config path`. In that profile’s configuration, add the following server under `mcp_servers`. Merge into any existing section. The client ID is public. Leave passwords and tokens out of the file.

```yaml
mcp_servers:
  commonquant:
    url: https://commonquant.ai/mcp
    trust: untrusted
    auth: oauth
    oauth:
      flow: device
      client_id: commonquant-agent
      scope: mcp.read
```

2. Review the source, then run these commands in a private terminal.

```sh
hermes plugins install 'Replikate-Labs/commonquant-plugins#plugins/commonquant' --enable
hermes mcp login commonquant --flow device
hermes mcp test commonquant
```

3. During login, check the address is [commonquant.ai/device](https://commonquant.ai/device) and enter the short code there. Review the requested access. Start a new session and ask “Read one published CommonQuant idea and cite a dated source.” Hermes may report that it skipped a duplicate server. Your profile supplies the OAuth settings for the single connection.

The example asks for `mcp.read` only. It cannot access your portfolio, spend credits or create a run. For private simulations, check [sandbox availability](https://commonquant.ai/agent-sandbox), sign out, change the scope to `mcp.read sandbox.read sandbox.manage` and sign in again. Review the permissions before approving. A simulation uses virtual cash.

With additional permissions, six tools can spend credits. Hermes shows the estimates bundled with the direct plugin. Even `get_ticker_research` and `read_advanced_analysis` can charge for a new report. Check the current [usage rules](https://commonquant.ai/connect/details#usage) and quote before approving. A Hermes confirmation cannot replace separate approval on CommonQuant when required.

Use `hermes mcp logout commonquant` and [revoke access](https://commonquant.ai/settings/connected-assistants) to disconnect. To remove the plugin, use `hermes plugins uninstall commonquant` and remove only its entry from your profile.

## Standalone agent skills

If your agent already connects to CommonQuant over MCP, you can add [trading sandbox instructions](https://commonquant.ai/.well-known/agent-skills/commonquant-trading-sandbox/SKILL.md) for historical replay and paper trading. First list the available skills. The second command installs one into the current project for Codex.

```sh
npx --yes skills@1.12.2 add https://commonquant.ai --list
npx --yes skills@1.12.2 add https://commonquant.ai --skill commonquant-trading-sandbox --agent codex --yes
```

For market research, choose `commonquant-market-research` instead. Skills provide instructions only. They cannot sign in, grant permissions or enable tools. Check [sandbox availability](https://commonquant.ai/agent-sandbox) before starting a simulation.

## Privacy and controls

Do not paste passwords, access keys or verification codes into chat. Account tools depend on the permissions you grant and your current plan. Starting new research may use your research allowance or credits. [Review or revoke account access](https://commonquant.ai/settings/connected-assistants).

To uninstall, run `claude plugin uninstall commonquant-research@commonquant` or `codex plugin remove commonquant@commonquant` in the relevant client. Revoke account access separately if needed.

Information is provided for research. Check the dates, coverage and original sources. CommonQuant does not execute trades or provide personalized financial advice.

[Setup](https://commonquant.ai/connect/advanced) · [Support](https://commonquant.ai/docs/mcp) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)

© Replikate Labs Pte. Ltd. All rights reserved.
