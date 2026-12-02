# Sicherheit und Datenschutz · Entwurf
| Grenze | Risiko | Anforderung ans Design |
| --- | --- | --- |
| Lokaler Gerätespeicher | Gemeinsames Tablet, Quoten und Datenverlust | keine Diagnosen oder Kommunikationshistorie; Backup, Migrations- und Neustarttests |
| Import und Symbolpakete | unzuverlässiger Inhalt, übergroße Archive oder fremde Inhalte | Typen, Größe und Struktur vor dem Einspielen prüfen; keine aktiven oder extern geladenen Assets, atomare Übernahme |
| Audio und Ausgabe | unbemerkte Übertragung gesprochener Texte | nur nachweislich lokale Ausgabe; fehlende Stimme anzeigen statt Cloud-Fallback |
| Test und Support | versehentlich echte Daten im Repo | nur synthetische Fixtures; keine Namen, Fotos, Audio oder personenbezogene Fallnotizen |
| Lieferkette | Rechte oder Herkunft unklar | Quellen und Lizenzen vor Aufnahme dokumentieren; [Register](DEPENDENCY-LICENSE-REVIEW.md) |

Sensible Inhalte aus Anwender-Backups nicht automatisch teilen oder protokollieren. Export ist eine bewusste Handlung mit verständlichem Hinweis auf die enthaltenen Daten. Offline-Betrieb ersetzt keine Prüfung in der konkreten Einrichtung.
