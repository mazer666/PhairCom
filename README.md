# PhairCom

PhairCom is an open augmentative and alternative communication (AAC) project for people of all ages. It brings familiar symbols, simple communication boards, and editable routines you can print together in a tool designed for offline use. It is not limited to one age, diagnosis, or setting.

**[Try the public PhairCom browser demo](https://phaircom-preview.volker-kowarsch.workers.dev/)** · The current state of the development: GitHub Actions builds and publishes every commit on `main` there, and the page names the commit it was built from. No sign-in. Please use sample data only and do not enter personal or sensitive information.

**Project status:** Early technology prototype, not a pilot-ready app. The Android test board can open, save as PDF, and speak offline in a first manual device check. This does not yet verify the full product or all accessibility and platform requirements. See the [current technical checks](https://github.com/mazer666/PhairCom/issues/7) and the [live acceptance checklist](https://github.com/mazer666/PhairCom/issues/3#live-acceptance-checklist).

**Target platforms:** Installable apps for macOS, Windows, Linux, Android, and iOS/iPadOS, plus [independent browser support](docs/03-features/F-07-platform-delivery.md). These are targets, not a list of supported releases.

**Planned app languages:** Austrian German (de-AT) first, German (de-DE) then English, French, Italian, and Spanish. The interface and the language of a routine or printout can be chosen separately. [Follow the localization work](https://github.com/mazer666/PhairCom/issues/18).

- [Product requirements and acceptance criteria](docs/01-product/PRODUCT-REQUIREMENTS.md)
- [Editable routines, starter examples, and A4 printing](docs/03-features/F-03-visual-routines-and-locales.md)
- [Documentation](docs/README.md) and [agent work plan](docs/07-project/AGENT-ORCHESTRATION.md)
- [Acceptance package for the shared foundation](docs/05-quality/ACCEPTANCE-PACKAGE.md)
- [Collecting the device facts for the pilot](docs/05-quality/DEVICE-PROFILE-COLLECTION.md)
- [Support channels and end of life](docs/01-product/SUPPORT-AND-LIFECYCLE.md)
- [Contributing](CONTRIBUTING.md) · [Agent instructions](AGENTS.md) · [Where to make changes](WHERE_TO_CHANGE.md)

## Share feedback

Ideas, improvement requests, bug reports, and symbol feedback are welcome. [Check existing issues](https://github.com/mazer666/PhairCom/issues) first, then choose the form that fits:

- [Suggest an idea or improvement](https://github.com/mazer666/PhairCom/issues/new?template=feature-request.yml). Tell us what you want to do and what's difficult today. No technical proposal needed.
- [Report a bug](https://github.com/mazer666/PhairCom/issues/new?template=bug-report.yml). Tell us what you expected, what happened, and how to reproduce it.
- [Report a confusing symbol](https://github.com/mazer666/PhairCom/issues/new?template=symbol-feedback.yml). Tell us what you thought it meant. Use the built-in catalog reference rather than a screenshot or personal image.

Keep personal data and real communication boards out of public issues. Report potential security vulnerabilities [privately](SECURITY.md).

English is the source language for project documentation. [The active documentation has been reviewed for English coverage](https://github.com/mazer666/PhairCom/issues/19). Contributions use synthetic examples only. Do not include real case data, personal photos or communication logs, or proprietary artwork.

Documentation is licensed under [CC BY 4.0](LICENSE-DOCS), with attribution to PhairCom contributors. Repository tools use [AGPL-3.0-or-later](LICENSE), also the intended app-code license. CC BY 4.0 is planned for original pictograms; third-party assets are documented separately.
