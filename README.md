# CommonQuant plugins

Check a market idea against the original evidence. Ask for publication dates, links and one reason to question the conclusion. [Use a connector in a browser](https://commonquant.ai/connect) or install a plugin below.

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

## Privacy and controls

Do not paste passwords, access keys or verification codes into chat. Account tools depend on the permissions you grant and your current plan. Starting new research may use your research allowance or credits. [Review or revoke account access](https://commonquant.ai/settings/connected-assistants).

To uninstall, run `claude plugin uninstall commonquant-research@commonquant` or `codex plugin remove commonquant@commonquant` in the relevant client. Revoke account access separately if needed.

Information is provided for research. Check the dates, coverage and original sources. CommonQuant does not execute trades or provide personalized financial advice.

[Setup](https://commonquant.ai/connect/advanced) · [Support](https://commonquant.ai/docs/mcp) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)

© Replikate Labs Pte. Ltd. All rights reserved.
