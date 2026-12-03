# Privacy and child-data protection release gate

**Tracking:** #20  
**Status:** Required project goal; applicability, implementation and release evidence are not yet verified. No legal certification or blanket compliance claim. Applies to pilot and release assessments for all intended platforms. This complements [data flows and release checks](DATA-FLOWS-AND-RELEASE-CHECKLIST.md), not a replacement for them. LOC-01, INT-01, COM-04, PLT-01/02.

## Applicable rules: record a decision for each deployment

| Regime | Project position |
| --- | --- |
| EU GDPR and applicable national law | GDPR is the mandatory design and assurance baseline. For each controller and actual processing activity, record scope, purpose, legal basis, categories, recipients, retention, rights and transfers. If content reveals health or disability information, assess Article 9 as well as Article 6 where applicable; not all AAC data are automatically special-category data. Screen for and complete a DPIA before high-risk processing where required. For consent-based services offered directly to children, assess Article 8 and the relevant national rule; no blanket claim that parental consent is always required or sufficient. |
| California CCPA as amended by the CPRA | Assess the actual operator, California business and processing nexus, statutory thresholds and any service-provider or contractor roles. A public repository, use in California, or use of the app does not by itself establish applicability. Keep no sale, no share for cross-context behavioral advertising and no ads as product defaults. If legally applicable, verify required notices and handling of access, correction, deletion and any applicable opt-out signals or restrictions, including provider chains. |
| US COPPA and other applicable children's privacy rules | Check the actual online service and its audience. COPPA may apply to operators of child-directed online services collecting personal information from children under 13 or to operators with relevant actual knowledge. Assess operational identifiers and third-party collection too, not just form fields. If applicable, document notices, parental rights and verifiable parental consent where required, limited retention, and provider constraints; otherwise do not add an age gate or collect dates of birth merely for compliance optics. |
| UK GDPR and the ICO Children's Code | Screen UK targeting and the actual processing. Assess the Children's Code when an online service processing personal data is likely to be accessed by children in the UK. Use high privacy by default and age-appropriate explanations. |
| Other jurisdictions | Record intended audience, operator, customers and markets; screen applicable national, US state and education-sector rules before expanding. Do not equate GDPR controls with universal legal compliance. Resolve material uncertainty before claiming support or inviting a pilot in the jurisdiction. |

## Baseline controls

- No mandatory accounts, telemetry, ads, profiling, geolocation, cloud sync, cloud speech or default sharing. No diagnosis or date-of-birth field and no speech or routine-use history. Boards may still contain personal or sensitive content supplied by users; handle the data accordingly. Treat a child's access to communication as independent of any privacy or routine settings.
- Verify each boundary separately: installed app, initial web load and updates, CDN/hosting logs, store, OS voice/backup/print services, explicit exports, project website and public support. No claim that a static site has no logs. Minimize request metadata, prohibit analytics identifiers, document providers, purposes, retention and transfers, and apply processor terms where required. Evaluate OS device backups and shared-device exposure; do not silently send boards or selected utterances to providers.
- Use only approved local speech paths. Use synthetic data for telemetry-negative tests and support. Export only user-selected content and explain when the OS, printer, or a chosen storage provider can receive it. Inspect logs, crash reports, file metadata, caches, backups and print spools for leaks. Do not promise secure erasure where the filesystem, printer, backups, or recipients are outside project control.
- Accessible plain-language privacy information and local controls for viewing, export and deletion; document how operators handle lawful rights requests for any data they hold. Separate maintainers' website/support roles from deployments that manage data in their own settings. Establish processor terms, transfer safeguards and incident/accountability procedures where applicable.

## Acceptance evidence (not run)

1. **Inventory and roles.** Document per-surface flows and who determines purpose and means. Show required approvals, provider terms, privacy notices, DPIA screening and any DPIA, retention and transfers before real personal data enters testing.
2. **Network and storage.** On each approved platform, compare an idle profile with fresh launch, offline reopening, speech, editing, import, print/PDF and backup/restore. Record and justify runtime, OS and delivery traffic separately. Verify no board or playback data leaves the authorized local boundary without explicit action. Verify no account, tracker or network speech is required. Inspect synthetic cache/log/crash/backup artifacts and shared-device behavior.
3. **User control.** Test intentional export, cancellation, local deletion and restore. Verify the app does not silently re-create deleted data from an unselected source. Document older copies, retention and deletion limits; never claim deletion from a recipient or independent device.
4. **Review and stop condition.** Keep separate evidence for pilot and release profiles. Unexplained egress, unresolved high-risk processing, missing applicable legal checks or privacy notices, or unavailable core access controls block the affected pilot/release scope. Record the review and the specific assessed conditions rather than asserting blanket compliance.

## Primary references

- [EU GDPR (EUR-Lex)](https://eur-lex.europa.eu/eli/reg/2016/679): especially Articles 3, 5–9, 12–22, 25, 28, 30, 32–35 and Chapter V.
- [California Privacy Protection Agency: CCPA/CPRA and applicability](https://cppa.ca.gov/faq.html).
- [Federal Trade Commission: COPPA FAQs and current rule](https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions).
- [Information Commissioner's Office: scope of the Children's Code](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/about-this-code/).
