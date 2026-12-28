# CommonQuant

Version **1.4.1** connects a compatible host to the CommonQuant research server at `https://commonquant.ai/mcp`. Sign in with a CommonQuant account (18+) and authorize the connection before using any tool. The skill helps an assistant find published ideas, cite the evidence and describe limitations. Additional tools can use the permissions you grant on CommonQuant.

For [Hermes Agent](https://github.com/Replikate-Labs/commonquant-plugins#hermes-agent), start with read access. The plugin requests approval before tool use and includes estimated credit ranges for six tools. Use the current quote and receipt to check the actual cost. Your Hermes settings and remembered approvals can affect which prompts you see.

## Install in Codex

Add the CommonQuant marketplace and install the plugin. Inspect the source before installation.

```sh
codex plugin marketplace add Replikate-Labs/commonquant-plugins
codex plugin add commonquant@commonquant
codex mcp login commonquant -c mcp_oauth_callback_port=40555
codex mcp list
```

Already installed the marketplace? Replace the first command with `codex plugin marketplace upgrade commonquant`, then run the remaining commands. If version 1.3.0 shows no server, updating restores it.

Restart your session to load the skill. The login command pins the approved local callback port for this command. Keep that port available. If you previously added a standalone CommonQuant server, use one setup path at a time.

For a local installation, verify the [published checksum](https://commonquant.ai/connect/advanced), extract this folder into the marketplace’s `plugins/` directory and follow the [host’s local marketplace guide](https://developers.openai.com/plugins/build/plugins). The [ChatGPT web guide](https://commonquant.ai/connect/setup?platform=chatgpt) covers custom MCP setup for eligible workspaces.

## Codex in the ChatGPT desktop app

On the same computer, run the Codex installation and sign-in commands above.
Restart the ChatGPT desktop app and open the Plugins Directory. Select
**CommonQuant by Replikate Labs** as the marketplace, then check that
**CommonQuant** is installed and enabled. **CommonQuant Company Filings**
is a separate connection for reading annual figures. Pick the account plugin
for the sandbox.

This [local marketplace](https://developers.openai.com/plugins/build/plugins)
works in supported Codex clients. It does not add a plugin to ChatGPT on the
web or to another computer. For ChatGPT on the web, follow the
[workspace setup guide](https://commonquant.ai/connect/setup?platform=chatgpt).

## First request

Ask “Use CommonQuant to read a recent public market idea. Show me its publication date, a link to the original source if available and one reason to question the idea. Use only free public tools.”

## Try a trading rule with virtual cash

Open the [financial agent sandbox](https://commonquant.ai/agent-sandbox) to set
a historical window or prepare a forward paper test. For a connection limited
to basic reads and the sandbox, use this login in place of the one above.

```sh
codex mcp login commonquant -c mcp_oauth_callback_port=40555 --scopes mcp.read,sandbox.read,sandbox.manage
```

Review the access request, then start a fresh session. Try “Check whether I can
replay SPY with $10,000 in virtual cash. Explain the available dates and costs.
Ask before creating anything.” The [tool guide](https://commonquant.ai/docs/agent-mcp.md#financial-agent-sandbox)
covers each step and how to resume. If runs are paused, prepare the rule and
wait. Paper decisions remain pending until an eligible session closes, prices
are available and you confirm a sync.

Simulations are private and use no credits or monthly MCP units. They cannot
place an order. Compare results after fees and slippage against buy and hold.
A model can remember events from a replay. Historical results do not predict
future performance.

## Account access

Sign in on CommonQuant and review the permissions before authorizing. Ask which tools are available to check access for free. A balance check also needs wallet.read. Never paste passwords, tokens or codes in chat. New work can use available credits or research allowance automatically. Review [usage and permissions](https://commonquant.ai/connect/details) and revoke access in [Connected assistants](https://commonquant.ai/settings/connected-assistants).

This plugin supports informational research. It does not provide personalized financial advice or place trades. Check the source and its date. An installation does not establish directory approval or that your account is connected.

[Help](https://commonquant.ai/docs/mcp) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)
