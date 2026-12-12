# CommonQuant Research

Use Claude to check a market story against the public evidence or compare companies using their historical financial statements. This plugin adds a research skill and a remote, read-only server. No CommonQuant login, payment details or access key is required.

The server address is `https://commonquant.ai/mcp/public`. Claude may flag it as unregistered because the [CommonQuant account connector](https://claude.ai/directory/commonquant) uses a separate address. Check the URL before you continue. The public server rejects account credentials.

## Try it

- “Read the newest CommonQuant idea. Include its date, a link to the source and one reason to question it.”
- “Use CommonQuant to find three profitable companies with growing revenue. Show the reporting periods and links to the financial data.”
- “Summarize the topics of the latest three public CommonQuant posts. Distinguish opinions from reported facts.”

## Access and privacy

The server receives the tool inputs it needs, such as a result limit, sector or public idea ID. It uses the connecting IP address for short-lived rate limits. Where a daily limit applies, the service stores counters under a hash of the IP address until the next UTC day, with a minimum lifetime of one minute. Public posts can include an author’s display name. The research skill sends no data to other services. Do not send secrets or private financial information. The plugin cannot access your account, unlock reports, alter holdings, place trades or create alerts. Financial data may be incomplete or delayed. Treat results as research and check the original sources.

## Install in Claude Code

```sh
claude plugin marketplace add Replikate-Labs/commonquant-plugins
claude plugin install commonquant-research@commonquant
claude mcp list
```

Restart Claude Code or reload plugins. Remove it with `claude plugin uninstall commonquant-research@commonquant`.

[Public tool reference](https://commonquant.ai/docs/public-research-mcp.md) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms) · [Support](mailto:support@agent.commonquant.ai)
