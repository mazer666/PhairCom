# Project standards

**Scope:** Contributions, drafts, reviews, and releases. Adapted from the PhairDLNA project standard.

- **Best-in-class** means a measurable benefit in preparation, communication, offline use, and printing. Do not add a feature solely for competitor parity. Keep the default view simple and advanced features optional.
- Use clear English names, small domain modules, and examples for beginners. Comments explain the reason, edge cases, and invariants rather than syntax. Targets: ≤300 lines per source file, ≤40 per function, complexity ≤10, nesting ≤3. Exceeding 500 lines per file or 60 per function requires documented review. Choose measurement tools after selecting the platform; until then, review manually.
- Centralize typed, versioned settings with safe defaults. Do not fail silently or use fallbacks that break offline promises. Review dependencies for fit, security, and licensing. Cover boundary, negative, and recovery cases.
- Design for local use first. No accounts, ads, or telemetry in the communication interface. Usage claims apply only to devices actually tested; identify untested platforms.
- Documentation is part of the deliverable. Do not mark placeholders complete. Track owner decisions and time-limited exceptions in the [decision log](DECISION-LOG.md).
- **Commit directly to main, with evidence.** Verify changes before publishing and keep them small. Do not overwrite newer work or bypass protections. Independent acceptance remains separate from committing changes.
