# CommonQuant for Claude Code

Test a decision against a past market window, follow it in a virtual account
or inspect the sources behind a published market idea. CommonQuant does not
route live orders or connect to brokers.

```sh
claude plugin marketplace add Replikate-Labs/commonquant-plugins
claude plugin install commonquant@commonquant
```

Restart Claude Code. Open `/mcp`, select CommonQuant, and approve the
permissions on CommonQuant with your own account (18+). Leave local port
40555 free for sign-in. If you already use the CommonQuant account server,
keep one connection to avoid duplicate tools.

Try `/commonquant:research` with “Look up SPY. Which result has the exact
symbol? Keep directory matches separate. Use only the free symbol search.”
The [worked example](https://commonquant.ai/blog/check-stock-symbols-in-chatgpt)
shows why a name match can be misleading. Use `/commonquant:sandbox` for a
simulation after checking the permissions below.

First ask “Check which CommonQuant operations are available. Start no research.”
Then ask “Show me the original source and publication date for one market idea.”
When the sandbox is available and authorized, try “Help me test a rule on SPY
with virtual cash. Agree on dates and costs with me before the first step.”

The sandbox is a simulation. Benchmark comparisons exclude dividends, interest
and taxes. Published prices can change. Results are for research and do not
predict returns. New research may consume credits. Check terms before approving
work. To limit access to published research, install `commonquant-research`
instead. To uninstall, run `claude plugin uninstall commonquant@commonquant`
and [revoke the grant](https://commonquant.ai/settings/connected-assistants).

[Setup](https://commonquant.ai/connect) · [Privacy](https://commonquant.ai/privacy) · [Terms](https://commonquant.ai/terms)
