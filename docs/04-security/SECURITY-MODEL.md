# Security and Privacy · Draft
| Boundary | Risk | Design requirement |
| --- | --- | --- |
| Local device storage | Shared tablet, quotas, and data loss | No diagnostics or communication history; backup, migration, and restart tests |
| Import and symbol packages | Unreliable content, oversized archives, or third-party content | Validate types, size, and structure before ingesting them; no active or externally loaded assets; atomic adoption |
| Audio and output | Unnoticed transmission of spoken text | Local output only with demonstrable evidence; display a missing voice instead of using a cloud fallback |
| Testing and support | Real data accidentally committed to the repository | Synthetic fixtures only; no names, photos, audio, or personal case notes |
| Supply chain | Unclear rights or provenance | Document sources and licenses before inclusion; [register](DEPENDENCY-LICENSE-REVIEW.md) |

Do not automatically share or log sensitive content from user backups. Export is a deliberate action accompanied by a comprehensible notice about the data it contains. Offline operation does not replace validation in the specific deployment.
