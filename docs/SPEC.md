# Zano Asset Studio — MVP Specification

## 1. Product objective

Build an open-source, browser-based planning, simulation and validation toolkit for Zano Confidential Assets.

The application helps users design asset parameters, model supply changes, plan token allocation, detect naming collisions and export asset configuration files.

Tagline:

Design. Simulate. Validate. Before you deploy.

The application must never deploy assets, connect wallets, sign transactions, request private keys or execute wallet RPC methods.

## 2. Technology stack

- Node.js 24
- pnpm
- Next.js with static export
- TypeScript strict mode
- SCSS and CSS Modules
- Zod
- BigInt and lossless JSON where required
- Vitest
- Playwright
- GitHub Actions
- Vercel

Use the Zano Asset Radar project as a reference for architecture, arithmetic utilities, collision detection, testing and semantic design tokens.

Repository:
https://github.com/ivanou-siarhei/ZANO_Assets-Radar

Reuse suitable code with applicable license attribution. Do not copy unnecessary infrastructure.

## 3. Protocol research

Before implementing protocol-specific validation, inspect the official documentation and relevant source code of a pinned Zano release.

References:

https://docs.zano.org/docs/build/confidential-assets/overview/

https://docs.zano.org/docs/build/confidential-assets/methods/create-asset/

https://github.com/hyle-team/zano

Confirm:

- Asset descriptor fields.
- Atomic unit representation.
- Supply limits.
- Decimal precision restrictions.
- Ticker and full-name constraints.
- Metadata length and encoding restrictions.
- Immutable and mutable parameters.

Record findings and source references in docs/KNOWLEDGE.md or docs/FINDINGS.md.

Do not invent protocol constraints. Distinguish application-level recommendations from confirmed consensus or wallet rules.

Unconfirmed optional rules must not block development of unrelated features. Clearly communicate validation coverage.

Do not deploy a test asset to investigate these rules.

## 4. Asset Designer

Provide inputs for:

- Ticker.
- Full name.
- Decimal precision.
- Maximum supply in human-readable units.
- Initial supply in human-readable units.
- Optional metadata.

Display:

- Exact atomic-unit values.
- Minimum representable unit.
- Initial supply percentage.
- Remaining unissued supply.
- Maximum representable supply for the selected precision.
- Validation errors and warnings.

Use exact BigInt arithmetic.

Reject negative amounts, malformed numbers, excess fractional digits, overflow and initial supply above maximum supply.

Apply confirmed protocol constraints separately.

Provide educational explanations of each field.

Do not generate an Asset ID for an asset that does not exist.

## 5. Supply Simulator

Support hypothetical dated mint and burn events.

For each event, calculate:

- Supply before the event.
- Event amount.
- Supply after the event.
- Percentage of maximum supply.
- Remaining issuance capacity.

Reject events exceeding maximum supply or burning more than the simulated outstanding supply.

Display a chart and an exact-value history table.

Allow adding, editing and deleting events.

Use deterministic ordering for events occurring on the same date.

Clearly label all results as hypothetical simulations.

No automatic minting, burning, scheduling or on-chain execution.

## 6. Allocation Planner

Allow custom allocation categories, including:

- Community.
- Treasury.
- Team.
- Liquidity.
- Reserve.

Calculate allocation amounts from the initial supply.

Support exact percentage arithmetic and deterministic rounding to atomic units.

Display a distribution chart, exact values and any unallocated remainder.

Allow partial draft allocations but reject finalized allocations above 100%.

Make clear that allocations are planning information only and do not enforce vesting, locking or distribution.

## 7. Identity Check

Use a compact, versioned reference dataset derived from the public Zano Asset Radar snapshot.

Source:
https://zano-assets-radar.vercel.app/

Include dataset provenance, observation date and trust limitations.

Support:

- Exact ticker matches.
- Case-insensitive ticker matches.
- Normalized-name matches.
- Basic mixed-script and invisible-character warnings.

Reuse established Radar detection logic where appropriate.

Do not classify matching assets as fraudulent.

Do not claim complete Unicode confusable detection unless implemented and tested.

Display matching Asset IDs and links to Radar where confirmed routes are available.

If the dataset is missing, invalid or stale, report the limitation.

Never claim that the absence of a match guarantees uniqueness.

Do not create a new RPC collector or require a live connection to Radar for core functionality.

## 8. Export and project drafts

Support:

1. Asset Studio project JSON containing a schema version, draft parameters, allocations and simulated events.
2. Zano asset descriptor JSON containing only the documented configuration fields.
3. Human-readable Markdown design report.

Support importing and validating Studio project files.

Preserve exact integers during JSON serialization. Never convert large atomic-unit values to JavaScript Number.

Ensure the asset descriptor uses the documented JSON representation expected by the target wallet version.

Do not silently include allocation or simulation fields in the wallet descriptor.

Disable descriptor export when required validation fails.

Label exported descriptors as locally checked, not network-verified or deployment-tested.

Support saving one or more drafts locally in the browser, with an explicit reset/delete action.

Handle storage failures gracefully.

## 9. UI and design

Use the existing Zano Asset Radar visual identity:

- Primary blue: #274CFF
- Cyan: #16D1D6
- Purple: #601FFF
- Midnight blue: #0C0C3A

Reference:
https://zano.org/media-kit

Provide Light, Dark and System themes.

Main navigation:

- Designer
- Supply Simulator
- Allocation
- Identity Check
- Export
- About

Use a responsive desktop and mobile layout.

Use semantic design tokens, accessible forms, keyboard navigation and readable validation messages.

All application text in English.

No Tailwind CSS.

Do not imply official Zano endorsement.

## 10. Privacy and security

All asset drafts and calculations stay in the browser unless the user explicitly exports them.

No authentication, analytics, tracking scripts or server-side draft storage.

Treat metadata and imported files as untrusted input.

Render metadata as inert text.

Do not automatically load external resources referenced in metadata.

Apply reasonable file size and input limits.

Never request secrets or wallet credentials.

No wallet SDK or transaction execution code.

## 11. Implementation milestones

Stage 0 — Research confirmed protocol rules and establish project structure.

Stage 1 — Shared asset model, validation, exact arithmetic and JSON serialization.

Stage 2 — Asset Designer and Supply Simulator.

Stage 3 — Allocation Planner and Identity Check.

Stage 4 — Draft storage, import/export and final UI integration.

Stage 5 — Testing, documentation and deployment preparation.

Proceed automatically when the relevant acceptance criteria pass.

Do not introduce enterprise infrastructure or unrelated features.

## 12. Acceptance criteria

- Correct exact arithmetic at uint64 boundaries and above JavaScript safe integer range.
- Correct supply and allocation calculations.
- Accurate lossless JSON export and import.
- Proper handling of invalid and missing inputs.
- Correct collision results using a labeled reference dataset.
- Graceful operation without the reference dataset.
- Responsive and accessible Light and Dark themes.
- No wallet connection or transaction-related functionality.
- Successful static export.
- Passing lint, typecheck, unit, formatting, build and browser checks.

Set up GitHub Actions for reproducible verification.

If local Windows or NVM issues block checks, report them and use CI in a separate branch after owner authorization. Do not weaken tests or bypass security settings.

## 13. Documentation

Maintain concise:

- README.md
- AGENTS.md
- docs/PROJECT.md
- docs/SPEC.md
- docs/DECISIONS.md
- docs/KNOWLEDGE.md
- docs/HANDOFF.md

Document current limitations and future plans.

Prepare an English README suitable for public release and Zano community review.

## 14. Learning Mode

After each major milestone, provide a short educational explanation in Russian:

- What was implemented.
- Why this architecture was chosen.
- Relevant engineering concepts.
- Important source files.
- Tests and actual results.

Learning Mode must not block implementation.

## Final constraints

This is a small planning toolkit, not a token issuance platform.

Keep the MVP simple, focused and independently useful.

Do not add wallet deployment functionality, even as an optional feature.

Do not publish or merge into the deployment branch without owner approval.