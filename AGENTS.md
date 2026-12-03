# PhairCom · Working rules

Read the [project standards](docs/00-governance/PROJECT-STANDARDS.md), [requirements method](docs/00-governance/REQUIREMENTS-METHOD.md), [roles](docs/00-governance/AGENT-ROLES.md), [quality gates](docs/05-quality/QUALITY-GATES.md), and [where to make changes](WHERE_TO_CHANGE.md).

- **Requirements before product code.** Before baseline approval, do research, write specifications and test designs, and build repository tooling only. Afterward, M0 is an isolated, disposable experiment.
- Work on the assigned issue. Agree file ownership, check locally, and publish reviewed work directly to `main`. No new work branches, pull requests, or force pushes. Do not rewrite files owned by another work package. Record conflicts, new dependencies, and decisions in the issue.
- Deliver evidence: requirement IDs, verifiable outputs, tests actually run, and open risks. Explicitly report missing devices, failed checks, and checks not run.
- Milestone acceptance needs independent review. CI is manual. No tags, public releases, or pilot approval without a project-owner decision. Verify the current `main` before committing and keep changes scoped. Do not bypass branch protection.
- Write project documentation, issue specifications, and contribution guidance in English. Keep localized product content, test fixtures, and immutable historical snapshots in their intended languages.
- PhairCom is age- and diagnosis-independent. Individual settings may have optional template packs. No personal data, proprietary symbol graphics, credentials, telemetry, or silent network access.
