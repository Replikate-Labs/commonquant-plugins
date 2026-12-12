# CommonQuant Research

Use Claude to check a market story against the public evidence or compare companies using their historical financial statements. This plugin adds a research skill and a remote, read-only server. No CommonQuant login, payment details or access key is required.

## Try it

- “Read the newest CommonQuant idea. Include its date, a link to the source and one reason to question it.”
- “Use CommonQuant to find three profitable companies with growing revenue. Show the reporting periods and links to the financial data.”
- “Summarize the topics of the latest three public CommonQuant posts. Distinguish opinions from reported facts.”

## Access and privacy

The server receives the tool inputs it needs, such as a result limit, sector or public idea ID. It uses the client IP for rate limiting. Do not send secrets or private financial information. The plugin cannot access your account, unlock reports, alter holdings, place trades or create alerts. Financial data may be incomplete or delayed. Treat results as research and check the original sources.

Install with `claude plugin install commonquant-research@commonquant` after adding the marketplace. Restart Claude Code or reload plugins. Remove it with `claude plugin uninstall commonquant-research@commonquant`.

[Public tool reference](https://commonquant.ai/docs/public-research-mcp.md) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms) · [Support](mailto:support@agent.commonquant.ai)
