# CommonQuant Research

Use Claude to check a market story against the public evidence or compare companies using their historical financial statements. This plugin adds a research skill and a remote, read-only server. Sign in with a free CommonQuant account (18+).

## Install and connect

In Claude Code, install the plugin with the following command.

```text
/plugin install commonquant-research --marketplace Replikate-Labs/commonquant-plugins
```

1. Restart Claude Code and open `/mcp`.
2. Choose the CommonQuant Research server at `https://commonquant.ai/mcp/public` and authenticate. Keep local port 40555 free during sign-in.
3. Sign in on CommonQuant and approve only `publications.read`. Return to Claude and try one question below.

If you used an earlier installation, update it and reconnect. Never paste a password, code or token in chat. You can [review or revoke access](https://commonquant.ai/settings/connected-assistants) at any time.

## Try it

- “Read the newest CommonQuant idea. Include its date, a link to the source and one reason to question it.”
- “Use CommonQuant to find three profitable companies with growing revenue. Show the reporting periods and links to the financial data.”
- “Summarize the topics of the latest three public CommonQuant posts. Distinguish opinions from reported facts.”

## Access and privacy

CommonQuant verifies the authorization and uses your account identifier, permissions, request settings and network information for access checks and limits. Requests can include a sector, result limit or public idea ID. Public posts can include an author’s display name. Avoid sending private financial information.

This connection can read published research. It cannot read your personal portfolio, view your balance, spend credits, unlock reports, change holdings, place trades or create alerts. Check the date and original sources. Financial figures can be incomplete or delayed.

[Setup and support](https://commonquant.ai/connect/advanced) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)
