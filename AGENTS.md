# Zano Asset Radar — coding agent instructions

Read `docs/SPEC.md` and `docs/00_COMMON.md` before doing any work. For this project SPEC v3 takes precedence over COMMON if requirements conflict. Start with stage −1, then stage 0; do not skip gates or advance without the developer's approval. Never invent RPC methods, response fields, node availability, test results or on-chain data. Save real sanitized fixtures before implementing production parsers. Use lossless parsing and BigInt for asset amounts. No wallet secrets, payments, external tracking or Tailwind. Record findings with evidence in `docs/FINDINGS.md`, architectural decisions in `docs/DECISIONS.md`, durable implementation knowledge in `docs/KNOWLEDGE.md`. Keep `docs/PROJECT.md` and README aligned with SPEC. At each gate, report files changed, commands actually run, test results, open blockers and next proposed stage. If live data is unavailable, stop or build an explicitly marked preview only; never weaken production validation without explicit approval.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
