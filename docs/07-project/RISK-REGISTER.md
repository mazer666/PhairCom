# Risks
| Risk | Early indicator | Countermeasure |
| --- | --- | --- |
| Local voice is missing or unreliable | Cold start in airplane mode remains silent | Device spike; examine a native alternative; no cloud redirection |
| Core becomes school software | Start board requires school-specific fields | Mandatory everyday flow for adults; context packages kept separate |
| Symbol is ambiguous or rights are missing | Repeated incorrect assignments, incomplete manifest | Examine alternatives; verify origin and approval for each symbol |
| Saved boards are lost | Interrupted write, browser clears storage | Backup/restore and recovery acceptance test |
| Agents modify the same files | Uncoordinated edits to the same files | File ownership in the issue; integrator for canonical files |
| Publication token expires | The workflow of the public demo fails with the reason of Cloudflare, the page keeps the last bundle | Renew the repository secret `CLOUDFLARE_API_TOKEN` before 6 March 2027; the publication stops without a valid token |
| Pilot starts without suitable assistive technology | Users cannot use the existing input path | Postpone the pilot or change the target device/access path; manual fallback |
| The bundle of the application grows past the budget | The measurement of the bundle crosses the limit of the budget gate | The gate fails the build before anything is published; the reader of the OBF and OBZ packages already added 22 KiB and the limit was raised once with a decision (D-041); a second raise needs a new decision and a smaller feature |
| A container that is read into the application carries something active | A picture with a script, an external address or a name that leaves the container | The reader refuses every such case with a named reason before anything is written, the pictures are read only from inside the package, and the check is part of the browser suite (SEC-01, INT-03) |
| The exchange works only inside this project | The proof of INT-02 needs a second, foreign application | The container profile is written down as a decision (D-037), the interoperability matrix names what a foreign program would still have to prove, and the reader is compared with the independent program of the repository |
