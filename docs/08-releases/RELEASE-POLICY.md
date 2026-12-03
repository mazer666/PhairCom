# Release policy

Do not publish a release or tag or approve a pilot without a project-owner decision. Check MUST and security blockers, license texts for each artifact, hashes and provenance, tested platforms, and recoverability. Report unsupported devices honestly. CI is manually triggered verification only; no deployment or release token in documentation checks. A public repository is not an app release.

Qualify apps and the web version separately. F-07 evidence covers packaging and installation, restarting, data migration, and the OS and browser profiles approved for release. Do not generalize evidence from one build to another or substitute it for missing platform proof.

Before a pilot or release, complete the [privacy release gate](../04-security/PRIVACY-RELEASE-GATE.md) for each affected profile and operator. Do not approve the affected scope with unresolved privacy blockers or use a blanket compliance claim.
