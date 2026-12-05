# Decision log

| ID | Status | Decision |
| --- | --- | --- |
| D-001 | Decided | Public repository and open project approach. |
| D-002 | Decided | Core independent of age and diagnosis. Classroom use is the first pilot and an optional template pack. |
| D-003 | Decided | Original visual symbol language and separately documented third-party licenses. Do not use third-party artwork without permission. |
| D-004 | Open | Choose the app delivery model after offline audio, storage, and printing checks on real devices. |
| D-005 | Open | Product baseline and pilot scope after independent review. |
| D-006 | Decided | Commit PhairCom changes directly to `main`, with no new work branches or pull requests. Acceptance is through independent review of the linked commit diff. |
| D-007 | Decided | Baseline addition of 5 December 2026: 23 requirement IDs registered in one atomic commit, with nine new domains in the requirements method and four recorded acceptance extensions on COM-02, COM-05, ACC-01 and SYM-01. Prepared in [BASELINE-ADDITIONS-PROPOSAL.md](../01-product/BASELINE-ADDITIONS-PROPOSAL.md). Independent review of the feature specifications is still outstanding (#1). |
| D-008 | Decided | Traceability gate hardened: a verified requirement needs evidence that names the observed result, placeholders are rejected, and `milestone` and `status` use controlled values. |
| D-009 | Decided | Pilot reference path: one mobile and one desktop device, as #7 requires. The concrete devices, OS versions, German voice and print route are still to be named before M1 acceptance; audio stays NOT RUN until then. |
| D-010 | Decided | Scope answers of 5 December 2026: multi-page rules in M1 through EDU-05 and accessible PDF outside M1; access paths published with the status promised, not implemented or verified (ACC-02); retention default is user data until deletion and live utterances for the session only; PLT-01 and PLT-02 stay M3 with PLT-03 in M1; NON-MVP-01 stays a process rule; the shared F-03 label in the generated index is accepted for now. |
| D-011 | Decided | Feature-level acceptance criteria for the 23 new IDs are written in the eight feature drafts (F01-AC-08 to F01-AC-10, F02-AC-06 and F02-AC-07, F03-AC-06 and F03-AC-07, F03R-AC-01, F04-AC-04, F05-AC-04 to F05-AC-07, F06-AC-04 and F06-AC-05, F07-AC-06 to F07-AC-13). Every new block states NOT RUN. The independent review of the feature specifications remains an open item of #1. |
| D-012 | Decided | The M0B gate is closed for the browser profile only: the device, audio, print and native shell paths stay NOT RUN with named gaps. |
| D-013 | Decided | M1 delivers the browser profile first (desktop and mobile browser), without a pilot and without a release. The pilot follows the acceptance of the profile. |
| D-014 | Decided | Toolchain of the browser profile: TypeScript with Vite, no UI framework, semantic HTML, node:test with Playwright for the browser checks. The Rust core is deferred to M3; a new review starts when two native shells are approved or when a measured WebView limit blocks a MUST. |
| D-015 | Decided | A template switch adds the starter routines of the chosen template as separate routines; the routine that is open keeps its content and its step ids, and a template that is already in the list is never added twice. |
| D-016 | Decided | All texts that a person reads in the product are German (de-AT) in M1, including the reasons of the exchange format. The language setting for the interface stays a named gap of LAN-01 until a text catalogue per language exists; the setting never rewrites saved content. |
| D-017 | Decided | A restore is decided on its own bar with three options: keep everything that exists, replace the named items, or cancel. The default keeps everything, cancelling changes nothing, and the bar names what the backup holds and what it would replace before anything is written (LOC-02). |
| D-018 | Decided | The print preview computes the pages with a documented model (A4 portrait, 12 mm margin, 12 pt text). A step that needs more room than a page offers is reported with a proposed change and never shrunk; the estimate is a model, not a measurement, and the physical print stays NOT RUN (EDU-05). |
| D-019 | Decided | The help is part of the application file, so it opens without a network. It offers three roles (self-managed, support, family) with the keyboard help and the restore help for everyone; the steps have not been followed by a person yet (DOC-01). |
