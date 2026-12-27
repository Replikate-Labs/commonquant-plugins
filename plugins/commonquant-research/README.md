# CommonQuant Research

Use Claude to check a market story against the public evidence or compare companies using their historical financial statements. This plugin adds a research skill and a remote, read-only server. Sign in with a free CommonQuant account (18+).

## Install and connect

In Claude or Cowork, [open CommonQuant Research](https://claude.ai/customize/plugins/id/b3281cbc-4852-4cdc-9198-f72b776c24a4%40anthropic-plugin-directory?via=directory), install it and connect your account. Approve only `publications.read`.

In Claude Code 2.1.292 or later, run these commands in a terminal. The second sets the [fixed callback port](https://code.claude.com/docs/en/mcp#use-a-fixed-oauth-callback-port) for your user account on this computer. Claude Code uses that setting for the same server URL.

```sh
claude plugin install commonquant-research --marketplace Replikate-Labs/commonquant-plugins
claude mcp add --scope user --transport http --callback-port 40555 commonquant-public https://commonquant.ai/mcp/public
```

1. Restart Claude Code and open `/mcp`.
2. Choose the CommonQuant Research server at `https://commonquant.ai/mcp/public` and authenticate. Keep local port 40555 free during sign-in.
3. Sign in on CommonQuant and approve only `publications.read`. Return to Claude and try one question below.

Already installed the plugin? Run just the second command if your user configuration lacks the server. To remove that setting, run `claude mcp remove --scope user commonquant-public`. You can [review or revoke access](https://commonquant.ai/settings/connected-assistants) at any time. Never paste a password, code or token in chat.

## Try it

- “Read the newest CommonQuant idea. Include its date, a link to the source and one reason to question it.”
- “Use CommonQuant to find three profitable companies with growing revenue. Show the reporting periods and links to the financial data.”
- “Summarize the topics of the latest three public CommonQuant posts. Distinguish opinions from reported facts.”

## Access and privacy

CommonQuant verifies the authorization and uses your account identifier, permissions, request settings and network information for access checks and limits. Requests can include a sector, result limit or public idea ID. Public posts can include an author’s display name. Avoid sending private financial information.

This connection can read published research. It cannot read your personal portfolio, view your balance, spend credits, unlock reports, change holdings, place trades or create alerts. Check the date and original sources. Financial figures can be incomplete or delayed.

[Setup and support](https://commonquant.ai/connect/advanced) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)
