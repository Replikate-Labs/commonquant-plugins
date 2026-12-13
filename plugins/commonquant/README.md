# CommonQuant

Version **1.3.1** connects a compatible host to the CommonQuant research server at `https://commonquant.ai/mcp`. Sign in with a CommonQuant account (18+) and authorize the connection before using any tool. The skill helps an assistant find published ideas, cite the evidence and describe limitations. Additional tools can use the permissions you grant on CommonQuant.

## Install in Codex

Add the CommonQuant marketplace and install the plugin. Inspect the source before installation.

```sh
codex plugin marketplace add Replikate-Labs/commonquant-plugins
codex plugin add commonquant@commonquant
codex mcp login commonquant -c mcp_oauth_callback_port=40555
codex mcp list
```

Already installed the marketplace? Replace the first command with `codex plugin marketplace upgrade commonquant`, then run the remaining commands. If version 1.3.0 shows no server, updating to 1.3.1 restores it.

Restart your session to load the skill. The login command pins the approved local callback port for this command. Keep that port available. If you previously added a standalone CommonQuant server, use one setup path at a time.

For a local installation, verify the [published checksum](https://commonquant.ai/connect/advanced), extract this folder into the marketplace’s `plugins/` directory and follow the [host’s local marketplace guide](https://developers.openai.com/plugins/deploy/connect-chatgpt). The [ChatGPT web guide](https://commonquant.ai/connect/setup?platform=chatgpt) covers custom MCP setup for eligible workspaces.

## First request

Ask “Use CommonQuant to read a recent public market idea. Show me its publication date, a link to the original source if available and one reason to question the idea. Use only free public tools.”

## Account access

Sign in on CommonQuant and review the permissions before authorizing. Ask for your account status to confirm access without using research credits. Never paste passwords, tokens or codes in chat. New work can use available credits or research allowance automatically. Review [usage and permissions](https://commonquant.ai/connect/details) and revoke access in [Connected assistants](https://commonquant.ai/settings/connected-assistants).

This plugin supports informational research. It does not provide personalized financial advice or place trades. Check the source and its date. An installation does not establish directory approval or that your account is connected.

[Help](https://commonquant.ai/docs/mcp) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)
