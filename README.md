# Zano Asset Studio

**Design. Simulate. Validate. Before you deploy.**

Zano Asset Studio is an independent, browser-based planning toolkit for Zano Confidential Assets. It helps you explore asset parameters before deployment. It does not connect to a wallet, request keys, sign transactions, deploy assets or execute wallet RPC methods.

![Zano Asset Studio preview showing the Asset Designer](docs/screenshot.png)

## What you can do

- Design an asset and inspect exact atomic-unit amounts and locally checked validation messages.
- Simulate hypothetical mint and burn events, with a chart and exact history.
- Plan initial allocations using deterministic atomic-unit rounding.
- Compare a ticker and name with a labeled reference snapshot from Zano Asset Radar.
- Save named drafts in this browser, import or export a Studio project, and export a descriptor or Markdown report.

Allocations and simulations are planning information; they do not enforce vesting, distribute tokens or schedule transactions. Drafts remain in browser storage unless you explicitly export them. Unsaved changes can be lost when the page is reloaded or browser data is cleared.

## Run locally

Requirements: Node.js 24 and pnpm 10.28.2, as specified by `packageManager` in `package.json`.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open the local URL printed by Next.js. To create and serve the static export:

```sh
corepack pnpm build
corepack pnpm serve:preview
```

The build is written to `out/`; the preview server listens on `127.0.0.1:3210`.

## Verify

```sh
corepack pnpm format:check
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
corepack pnpm exec playwright install chromium
corepack pnpm test:e2e
```

The browser suite tests the static build, so run `build` before `test:e2e`. It exercises desktop and mobile Chromium, including automated accessibility checks in light and dark themes. Automated checks do not replace manual accessibility or cross-browser testing. GitHub Actions configuration is in [.github/workflows/verify.yml](.github/workflows/verify.yml).

On the current Windows environment, NVM may report no active version even when Node 24 is installed. Adding its installed directory to the process `PATH` and setting `COREPACK_HOME` to a writable local directory allows the commands above to run. The browser test command starts and stops its own local server, so port 3210 must be free. To use an already installed Chromium-compatible browser locally, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to its executable path.

## Data, validation and limitations

- The bundled Radar reference was observed on **2026-12-12**. It is an unverified single-source preview, may be incomplete, and is marked stale after 30 days. A matching name or ticker does not imply fraud; no match does not guarantee uniqueness. Unicode warnings cover only basic mixed scripts and invisible characters. See [provenance and protocol research](docs/KNOWLEDGE.md).
- Wallet-specific checks are based on inspected Zano release 2.2.3.608 source. The exported descriptor uses documented fields and exact JSON integer literals, but has **not** been verified against a network or tested through deployment. Validation coverage is not a claim that all consensus and wallet rules have been checked.
- Browser storage can be unavailable or cleared. Export a Studio project if you need a portable backup. Imported files are size-limited and validated; metadata is treated as text.
- The interface is an early preview. A full manual accessibility and cross-browser audit, and verification of the prepared CI workflow on GitHub, remain outstanding.

The static export can be hosted on a static host such as Vercel using Node.js 24, `corepack pnpm install --frozen-lockfile`, `corepack pnpm build`, and `out` as the output directory. This repository does not publish or deploy automatically.

## License and attribution

The project is available under the [MIT License](LICENSE). The compact Radar-derived dataset and fixture retain their source attribution and license in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Zano Asset Studio is not affiliated with or endorsed by Zano.
