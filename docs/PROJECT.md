# Zano Asset Studio

Zano Asset Studio is a browser-based planning, simulation and validation toolkit for Zano Confidential Assets. It does not deploy assets, connect wallets, sign transactions or execute wallet RPC methods.

The planned MVP covers asset design, hypothetical supply simulation, allocation planning, identity checks against a labeled reference dataset, and local drafts and exports. See [SPEC.md](SPEC.md) for the full requirements.

Current status: stage 5 is ready for review. Asset Designer, the hypothetical Supply Simulator, Allocation Planner, Identity Check, local draft storage and project, descriptor and report exports are available in the early preview. Local unit, browser, automated accessibility and static-build checks passed; the prepared GitHub Actions workflow has not yet run on GitHub. Wallet descriptor output is locally checked, not network-verified or deployment-tested. See [FINDINGS.md](FINDINGS.md) for verification and remaining questions.
