# Zano Asset Studio

**Design · Simulate · Validate — before you deploy.**

[![Live demo](https://img.shields.io/badge/Live%20Demo-Asset%20Studio-274CFF?style=flat-square)](https://zano-assets-studio.vercel.app/)
[![CI](https://github.com/ivanou-siarhei/ZANO-Assets-Studio/actions/workflows/verify.yml/badge.svg)](https://github.com/ivanou-siarhei/ZANO-Assets-Studio/actions/workflows/verify.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-16A7B0?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-24-601FFF?style=flat-square)](https://nodejs.org/)

[**Open Asset Studio**](https://zano-assets-studio.vercel.app/) · [Companion project: Asset Radar](https://zano-assets-radar.vercel.app/)

## Why Asset Studio?

Designing a Confidential Asset involves decisions about supply, precision, distribution and identity. Some parameters, such as the maximum supply, have long-term consequences. Large atomic-unit values also require exact arithmetic rather than ordinary floating-point calculations.

Zano Asset Studio is an independent, open-source workspace for exploring those decisions **before any on-chain action**. It brings design, supply modeling, allocation planning, naming checks and export into one browser-based toolkit.

No wallet connection, private keys, transaction signing or token issuance. Studio is a planning tool, not a deployment platform.

## Features

| Tool | What it helps you do |
| --- | --- |
| **Asset Designer** | Define a ticker, name, precision, initial and maximum supply, and metadata; inspect exact atomic values and local validation feedback. |
| **Supply Simulator** | Explore hypothetical issuance and burn events through a chart and a numerical history. |
| **Allocation Planner** | Model initial distribution across custom categories with deterministic atomic-unit rounding. |
| **Identity Check** | Discover matching tickers and similar names using a labeled reference snapshot from Asset Radar. |
| **Drafts & Export** | Keep named drafts in browser storage, import/export Studio projects, and generate a descriptor JSON or a Markdown design report. |

Allocations are plans, not enforceable vesting or distribution schedules. Supply events are simulations, not transactions.

## Two tools, one asset lifecycle

Studio complements [Zano Asset Radar](https://github.com/ivanou-siarhei/ZANO_Assets-Radar), a research tool for existing Confidential Assets.

```mermaid
flowchart LR
    A[Asset Studio: design and simulate] --> B[Optional external wallet workflow]
    B --> C[Asset Radar: discover and research]
    C -. reference catalog .-> A
```

Any actual asset creation is outside Studio and is entirely optional. You can use Studio without ever deploying an asset.

## Architecture

```mermaid
flowchart TD
    UI[Next.js and React interface] --> Logic[Validation and planning logic]
    Logic --> Math[Exact integer arithmetic]
    UI --> Ref[Bundled Radar reference]
    UI --> Local[Browser draft storage]
    UI --> Export[Local file exports]
```

- TypeScript, React, Next.js static export and SCSS.
- BigInt, lossless JSON and schema validation for exact quantities and structured inputs.
- No dedicated application backend, database or wallet RPC integration.
- Vitest, Playwright and automated accessibility checks; GitHub Actions for continuous verification.

## Getting started

Requirements: Node.js 24 and pnpm 10.28.2, as pinned in `package.json`.

```sh
git clone https://github.com/ivanou-siarhei/ZANO-Assets-Studio.git
cd ZANO-Assets-Studio
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open the development URL printed in your terminal. For a static production-style build:

```sh
corepack pnpm build
corepack pnpm serve:preview
```

The export is generated in `out/`; the preview server uses `127.0.0.1:3210`. For static hosting, use Node.js 24, the pinned pnpm version and `out/` as the published directory.

## Quality checks

```sh
corepack pnpm format:check
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
corepack pnpm exec playwright install chromium
corepack pnpm test:e2e
```

The browser suite requires the static build and an available port 3210. It covers Chromium on desktop and mobile, including automated accessibility checks. See [CI runs](https://github.com/ivanou-siarhei/ZANO-Assets-Studio/actions) for actual results; a full manual accessibility and cross-browser audit is not claimed.

## Data, privacy and limitations

- Identity checks use a bundled Asset Radar snapshot observed on December 12, 2026. This is single-source PREVIEW data, not independently verified, and becomes stale after 30 days. Matches do not prove fraud; no match does not establish uniqueness. Unicode warnings are limited to basic mixed-script and invisible-character checks.
- Wallet-specific validation is based on inspected Zano release 2.2.3.608 source. The descriptor export uses documented fields and exact JSON integers, but has not been validated by an actual network deployment. Local checks do not guarantee wallet acceptance or full consensus-rule coverage.
- Drafts are stored in the browser; explicit exports provide portable backups. Browser storage may be cleared or unavailable, and unsaved changes can be lost. Imported files are validated and bounded in size; metadata is displayed as text.
- Studio does not execute wallet operations or assess financial safety, asset backing or investment quality.

## Roadmap

These are proposed enhancements, not implemented features or release commitments.

| Direction | Potential improvements |
| --- | --- |
| **Asset design** | Reusable templates for loyalty, gaming, governance and other asset use cases; side-by-side design comparison; clearer parameter guidance. |
| **Tokenomics** | Vesting and unlock simulations, scenario comparison, inflation metrics and richer allocation reports. All remain planning-only. |
| **Identity research** | Refreshable versioned Radar reference data, expanded naming analysis and more detailed source attribution. |
| **Developer toolkit** | Documented reusable TypeScript utilities, richer exports and additional protocol-version-specific validation with explicit coverage. |
| **Local-first experience** | Optional offline/PWA support, portable draft collections and improved accessibility and browser coverage. |

Wallet connection, token creation, transaction signing and automated on-chain execution are outside the planned scope.

## Feedback and contributions

Ideas, bug reports and validation examples are welcome via [GitHub Issues](https://github.com/ivanou-siarhei/ZANO-Assets-Studio/issues). Please do not include private keys, wallet credentials or confidential project data.

## License and attribution

Released under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for the Radar-derived reference data and fixture attribution.

Learn more about the underlying protocol in the [Zano documentation](https://docs.zano.org/).

Zano Asset Studio is an independent community project, not an official Zano product or endorsement.
