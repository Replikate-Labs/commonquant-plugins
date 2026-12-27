# CommonQuant for Claude

Check the sources behind a market idea. Where the sandbox is available, replay
a decision on a past date or follow it in a paper account as new prices arrive.
CommonQuant cannot connect to a broker or place live orders.

## Connect

Install the plugin, connect CommonQuant and review the permissions in your
browser. Sign in with your own CommonQuant account (18+). Keep one connection
if you already use the CommonQuant account server.

In Claude Code 2.1.292 or later, you can install from the publisher in a terminal.

```sh
claude plugin install commonquant --marketplace Replikate-Labs/commonquant-plugins
```

Restart Claude Code. Open `/mcp`, select CommonQuant and leave local port
40555 free for sign-in.

## Try the two skills

Try `/commonquant:research` with “Look up SPY. Which result has the exact
symbol? Keep directory matches separate. Use only the free symbol search.”
The [worked example](https://commonquant.ai/blog/check-stock-symbols-in-chatgpt)
shows why a name match can be misleading. Use `/commonquant:sandbox` for a
simulation after checking the permissions below.

First ask “Check which CommonQuant operations are available. Start no research.”
Then ask “Show me the original source and publication date for one market idea.”
When the sandbox is available and authorized, try “Help me test a rule on SPY
with virtual cash. Agree on dates and costs with me before the first step.”

## Data and permissions

This plugin contains two written skills and a remote MCP connection to
`https://commonquant.ai/mcp`. It installs no executable and reads no local
credentials. Claude handles OAuth. Keep passwords and verification codes
out of chat.

Claude sends the selected tool and its inputs to CommonQuant. Those may
include a ticker, dates, a research question, portfolio details or a virtual
decision. CommonQuant checks your account and permissions. Results sent
back to Claude can include research, holdings and account usage. Depending
on access, tools can also save research, change alerts or holdings and
record decisions in a private simulation journal. Review changes and any
credit cost before approving. CommonQuant uses service providers for hosting,
market data and AI features. See the [privacy notice](https://commonquant.ai/privacy)
for retention and deletion. Claude handles your chat under its own policies.

The sandbox is a simulation. Benchmark comparisons exclude dividends, interest
and taxes. Published prices can change. Results are for research and do not
predict returns. New research may consume credits. Check terms before approving
work. To limit access to published research, install `commonquant-research`
instead. You can [revoke the grant](https://commonquant.ai/settings/connected-assistants)
at any time. To remove a publisher installation in Claude Code, run
`claude plugin uninstall commonquant@commonquant`.

[Setup](https://commonquant.ai/connect) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)
