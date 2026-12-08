# Security and Privacy · Draft
| Boundary | Risk | Design requirement |
| --- | --- | --- |
| Local device storage | Shared tablet, quotas, and data loss | No diagnostics or communication history; backup, migration, and restart tests |
| Import and symbol packages | Unreliable content, oversized archives, or third-party content | Validate types, size, and structure before ingesting them; no active or externally loaded assets; atomic adoption |
| Audio and output | Unnoticed transmission of spoken text | Local output only with demonstrable evidence; display a missing voice instead of using a cloud fallback |
| Testing and support | Real data accidentally committed to the repository | Synthetic fixtures only; no names, photos, audio, or personal case notes |
| Supply chain | Unclear rights or provenance | Document sources and licenses before inclusion; [register](DEPENDENCY-LICENSE-REVIEW.md) |

Do not automatically share or log sensitive content from user backups. Export is a deliberate action accompanied by a comprehensible notice about the data it contains. Offline operation does not replace validation in the specific deployment.

## Three different questions about data that leaves the device

The audit of 8 December 2026 (see [AUDIT-2026-12-08.md](../07-project/AUDIT-2026-12-08.md)) showed that the hosting provider may add metadata of its own to the response of the public demo. Three questions must not be mixed up:

| Question | Answer of this project | How it is proven |
| --- | --- | --- |
| Does the application send telemetry or data of a person? | No. The application sends nothing; it keeps the data on the device and exports only on the explicit action of the person. | The browser checks observe that no request leaves the origin; the read-only gate of the bundle pins the inline script and the inline style; the [CI policy](../07-project/CI-POLICY.md) describes the publication |
| Does the hosting add metadata of its own? | The hosting provider may add network error logging metadata to the response. This is a property of the hosting, not of the application, and it is documented as such. | The anonymous check of the published page reads the response headers of the live route |
| Does the project comply with a data protection law? | This project states no such claim. A legal assessment is not part of the engineering work and needs the owner. | - |

The report of a risk is not a claim of a breach, and a hosting metadata is not a telemetry of the application.
