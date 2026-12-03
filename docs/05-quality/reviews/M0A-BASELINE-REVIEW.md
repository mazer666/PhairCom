# M0A · Review vor Baseline-Freigabe

**Geprüfter Stand:** `1b73715fba995865f3926a831282e45b757ecd1d`. **Empfehlung:** Noch nicht zur Freigabe vorlegen. Zuerst Klickpfade belegen, PLT-Prüffälle eindeutig machen und die offenen Grenzen im Entscheidungspaket auflösen. Das ist keine Implementierungs- oder Pilotabnahme.

## Nachvollziehbarkeit

18 kanonische MUSS-IDs stimmen mit Metadaten und Zuordnung zu sieben Feature-Dateien überein. Alle stehen auf Entwurf, ohne ausgeführten Produktbeleg. In F-01 bis F-06 sind 26 eindeutige Testfall-IDs für 16 Anforderungen vorhanden. F-07 und die Plattformmatrix beschreiben Verfahren und Profile, enthalten am bewerteten Stand aber keine einzelnen stabilen Prüfschlüssel für die beiden PLT-IDs. Andere ergänzende Fälle bleiben separat. Die Prüfung umfasst die Existenz der Zuordnung, nicht die Erfüllung der Tests.

| Anforderung | Feature / Meilenstein | Explizite Testzuordnung |
| --- | --- | --- |
| COM-01 | F-01 / M1 | F01-AC-01, F01-AC-07 |
| COM-02 | F-01 / M1 | F01-AC-02 |
| COM-03 | F-01 / M1 | F01-AC-03 |
| COM-04 | F-02 / M1 | F02-AC-01, F02-AC-02, F02-AC-03, F02-AC-04, F02-AC-05 |
| COM-05 | F-01 / M1 | F01-AC-06 |
| EDU-01 | F-03 / M1 | F03-AC-01, F03-AC-05 |
| EDU-02 | F-03 / M1 | F03-AC-02, F03-AC-05 |
| EDU-03 | F-03 / M1 | F03-AC-03, F03-AC-05 |
| SYM-01 | F-04 / M1 | F04-AC-01, F04-AC-03 |
| SYM-02 | F-04 / M1 | F04-AC-02, F04-AC-03 |
| ACC-01 | F-01 / M1 | F01-AC-04 |
| LOC-01 | F-05 / M1 | F05-AC-01, F05-AC-02, F05-AC-03 |
| INT-01 | F-06 / M1 | F06-AC-01 |
| INT-02 | F-06 / M2 | F06-AC-02, F06-AC-03 |
| GEN-01 | F-03 / M1 | F03-AC-04 |
| GEN-02 | F-01 / M1 | F01-AC-05, F01-AC-07 |
| PLT-01 | F-07 / M3 | Verfahren vorhanden, stabiler Prüfschlüssel fehlt |
| PLT-02 | F-07 / M3 | Verfahren vorhanden, stabiler Prüfschlüssel fehlt |

**Ausgeführt am geprüften Snapshot:** Abgleich der ID-Mengen und Eindeutigkeit der Testfälle; `generate_requirement_views.py --check` und vier Unit-Tests zur Requirements-Dokumentation bestanden. **NOT RUN:** reale Kommunikation, Audio, Zugänglichkeit, A4-Druck, Import-/Recovery, Benchmark, Formatschnittstellen, Plattform- und Geräteprüfung.

## Befunde

| Priorität | Befund | Korrektur oder Entscheidung |
| --- | --- | --- |
| Freigabeblocker U-01 | UX-01–04 sind beschrieben, aber die Pflichtpfade sind nicht vollständig durchgeklickt belegt. Statische Ansichten belegen keine Übergänge oder Rückkehr. | #15: überprüfbare Klickdemo (Haupttafel, Untertafel und zurück, Editor und A4, Offline ohne Stimme) mit Hoch-/Quer- und schmalem Profil dokumentieren. Sichtbare Zustände und reale Assistenztechnik getrennt prüfen. |
| Nacharbeit P-01 | F-07 / PLT-01/02: Verweis auf Profilverfahren vorhanden, aber nicht mit einzelnen Prüfschlüsseln und reproduzierbaren Pass-/Fail-Bedingungen pro Ziel. | In den zuständigen Feature-/Profil-Dokumenten stabile ACs für App-Start ohne Website, Web-URL ohne Konto, vorbereiteten Offline-Neustart, profilabhängigen Restore und Negativfälle ergänzen. |
| Nacharbeit P-02 | Vorgeschlagene Geräte sind nicht bestätigte Referenzprofile. Abweichungen zwischen Pilot-MUSS COM-04, rein visueller Nutzung und späterer Freigabe sind bei Produktbeschreibungen missverständlich. | Vor Spike konkretes reales Mobil- und Desktop-Ziel plus Browser festlegen. Pro Profil Stimme, Screenreader, Druckweg und Netztest nachweisen. Fallback erhält Ausdruck, ersetzt keinen Audio-PASS. |
| Nacharbeit R-01 | REL-03–08 aus #2 und NT-01–08 aus #4 überschneiden sich mit F-01/02/05/06/07, ohne bereits selbst normative IDs zu sein. Mehrere offene Regeln beeinflussen Testausgänge. | Bestehende IDs zuerst präzisieren: Geste vs. bewusste Wiederholung (COM-03/04); kein Datenverlust beim kontrollierten Schreibfehler und expliziter Restore bei gelöschtem Browserprofil (LOC-01/PLT-02); ungültige Pakete vor Schreiben zurückweisen (INT-01). Paketgrenze/Importkonflikt, bewusste Bestätigung und Assetfreigabe klar entscheiden statt doppelt normieren. |
| Nacharbeit R-02 | „Offline“ ist je Pfad anders: vorbereitete URL, App-Start, Stimme, Betriebssystemdruck und Export sind keine gemeinsame Messung. | Offline und bei erreichbarem Netz instrumentiert prüfen; Sprachausgabe ohne Netz-Ersatz, gewählte OS-Druckroute als eigene Grenze. Vorbereitete Kacheltexte bleiben Teil der Tafel, flüchtige Äußerung/Historie nicht Teil von Export, Backup oder Protokoll. |
| Entscheidung Q-01 | Zwei-Aktivierungen-Limit, p95 für sichtbare Rückmeldung und vorbereiteten Kaltstart sowie 20-%-Vergleichsziel sind noch nicht verabschiedet. | Zielwerte und Messprofile explizit entscheiden. COM-04 (p95 800 ms in 20 Pilotäußerungen) ist bereits ein MUSS des Entwurfs; fehlende Ausgaben nicht aus der Erfolgsprüfung löschen. Für Benchmark gleiche Aufgaben und Hilfe, keine niedrigere Erfolgsquote, kein pauschales Gesamtranking. |
| Hinweis I-01 | Interner Backup-Rundlauf in M1 und unabhängiger OBF-/OBZ-Austausch in M2 sind getrennt und prüfbar beschrieben. | Haltet die unabhängige Gegenstelle und beide Richtungen je Format als Beleg fest; Produkt- und Formatversionen sowie nicht darstellbare Felder angeben. |

## Getrennter Gegencheck

Ein separat gebriefter, nur lesender MiniMax-Review bestätigte die Lücken bei PLT-Prüfschlüsseln, Offline-Geltungsbereichen und fehlendem Klickbeleg. Seine Vorschläge wurden gegen Quelle und Scope geprüft. Ein einziger verbindlicher Primärfall pro Anforderung ist nicht nötig: unabhängige Pfade dürfen mehrere Fälle haben. Die 48 tatsächlich ausgelieferten Begriffe, 120-Sekunden-Aufgaben bei realem A4-Workflow und reale Assistenztechnik sind spätere M1-Nachweise, keine Gründe, einen Dokumentationsentwurf als Produktfehler zu werten. Die fehlenden PLT-Testdefinitionen sind vor Freigabe nachzuliefern; ihre Ausführung folgt erst im vorgesehenen Meilenstein.

## Übergabe

[#15](https://github.com/mazer666/PhairCom/issues/15) validiert die Designpfade, [#16](https://github.com/mazer666/PhairCom/issues/16) und [F-07](../../03-features/F-07-platform-delivery.md) konkretisieren die Profilprüfungen. Nacharbeit und Beschlussreihenfolge stehen in [Offene Entscheidungen](../../07-project/OPEN-DECISIONS.md). Referenzprofilwahl ist ein Planungsschritt; der konkrete Machbarkeitsnachweis folgt erst in #7. Keine Änderung der kanonischen Requirements durch dieses Review.

## Nachprüfung vor Freigabevorlage

- **U-01 · Design-Klickbeleg:** [UX-01–04](../../../design/ux/CLICK-DEMO-EVIDENCE.md) am Entwurf in Chrome bestätigt, bei Desktop-Breite und in drei simulierten Handy-/Tablet-Größen. Kein Android-Hardware-, Audio-, Druck-, Screenreader- oder Nutzertest, keine visuelle Freigabe durch den Projektinhaber.
- **P-01 · PLT-Testdefinitionen:** [F-07](../../03-features/F-07-platform-delivery.md) enthält F07-AC-01 bis F07-AC-05. Zusammen mit den 26 übrigen ACs hat jede der 18 kanonischen IDs eine zuordenbare Prüfspezifikation. Die fünf neuen IDs und Klartextzuordnung zu beiden PLT-IDs wurden statisch geprüft und auf `main` bestätigt. Alle fünf sind NOT RUN.
- **P-02 / R-01 / R-02 / Q-01:** Konkrete Empfehlung zu Geräte-Gates, Kandidaten und Messwerten im [Entscheidungspaket](../../07-project/OPEN-DECISIONS.md). Keine Behauptung zur Eignung realer Geräte, kein Architekturentscheid und keine neuen normativen IDs. Belegstände: Klickdemo `8ce908fa4c9b9abce0297021f16e69ff8585d29e`, F-07 `8913756a43279c167d5ae6e4770de7555e96f7d0`.

**Aktuelle Empfehlung:** Die drei Entscheidungen D-01 bis D-03 können vorgelegt werden. Wenn der Projektinhaber D-03 freigibt, beginnt #7 mit Geräte-Vorprüfung; nur bestätigte Referenzprofile werden getestet. Die erste Review-Empfehlung oben dokumentiert den historischen Quellstand.
