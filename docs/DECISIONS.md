# Architectural decisions

## Stage 0

- Use Next.js static export and a clearly marked placeholder while research continues. This keeps the preview independent of a server and makes no claims about protocol validation. Product and technology constraints are specified in [SPEC.md](SPEC.md).
- Pin pnpm 10.28.2 for this scaffold: pnpm 12.29.0 could not open its store operation lock in the current environment. ESLint 9 and TypeScript 5.9 were selected for compatibility with the installed Next.js lint configuration; pnpm reports ESLint 9 as deprecated, so the dependency set needs a supported compatible update.

## Stage 1

- Store editable amounts, precision and percentages as strings in version 1 Studio drafts; preserve incomplete input and avoid conversion through JavaScript `Number`. Parse valid amounts to BigInt atomic units when calculating. Studio project JSON is not a wallet descriptor.
- Separate application arithmetic errors from pinned-wallet text and precision checks. This avoids presenting wallet behavior as a universal consensus rule. Wallet descriptor serialization is deferred until its compatibility is researched and tested.
- Reject unknown project fields and numeric amount values. Limit file and input sizes. The JSON library rejects conflicting duplicate keys but accepts duplicate keys with identical values; this is a known import limitation.

## Stage 2

- Simulations order events by date and preserve their editable-list order on the same date. Calculation stops at the first invalid event; later results are not presented as valid. Percentages are truncated to two decimal places using integer arithmetic, and a zero maximum displays `N/A`.
- Keep current drafts in component memory until the storage milestone; the interface explicitly warns that refresh clears them. The chart uses scaled values only for display and the history table shows exact amounts.

## Stage 3

- Allocation percentages use four decimal places and integer arithmetic. Each category is rounded down independently to an atomic unit; any unassigned or fractional atomic units stay in the displayed remainder. Totals above 100% do not produce a displayed allocation.
- Bundle a compact versioned Radar reference containing only asset IDs, tickers and names. Treat it as a single-source preview, warn after 30 days as an application freshness policy, and never describe matches as proof of fraud or absence of matches as proof of uniqueness. Name matching uses NFKC, lowercase and whitespace folding; warnings cover a limited set of scripts and invisible characters.

## Stage 4

- Store up to 30 named drafts in a versioned localStorage envelope. Studio project data uses decimal strings and is validated before saving or loading. Storage failures are reported without silently replacing invalid stored data; clearing saved data requires an explicit action.
- Export the six fields in the documented simplewallet example, with BigInt serialized as exact JSON number literals. Descriptor export requires the implemented asset validation and is labeled locally checked, not network-verified or deployment-tested. Allocation and simulation data stay in the Studio project and report, not the descriptor.
- The Markdown report escapes untrusted text and records input drafts even when calculations are invalid. Import and export file sizes are bounded; imported allocation and event IDs must be unique within their respective lists.

## Stage 5

- Run browser checks against the generated static export with a loopback-only preview server. A small runner owns the server lifecycle; Playwright's built-in web-server cleanup did not finish in the restricted Windows environment. The runner does not skip checks or alter security settings.
- Test desktop and mobile Chromium, and run axe WCAG-tagged checks in light and dark themes including validation errors. Automated checks supplement rather than replace manual accessibility and cross-browser review.
