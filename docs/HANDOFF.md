# Handoff

Current stage: 5, ready for review. GitHub Actions is prepared in `.github/workflows/verify.yml` but has not run on GitHub; the workspace is not an initialized Git repository. Browser scenarios and automated WCAG checks are in `e2e/studio.e2e.ts`; `pnpm test:e2e` starts and stops a local server for the static `out/` build. Local checks passed using Node 24.24.0, pnpm 10.28.2 and installed Chrome; NVM has no active Node version. Saved drafts are stored only in localStorage; unsaved edits can be lost. Descriptor export uses exact JSON integer literals and documented input fields but has not been tested with a wallet, deployment or network. The Radar reference is a dated, unverified single-source preview. Manual accessibility and wider browser testing and dependency warnings remain open. No publication or deployment has been performed.

See [FINDINGS.md](FINDINGS.md) for the assessment and [SPEC.md](SPEC.md) for the planned product and acceptance criteria.
