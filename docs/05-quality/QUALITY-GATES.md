# Quality Gates und Nachweise
Ein Gate braucht einen positiven Nachweis und einen Negativfall, der wirklich fehlschlägt. Nur PASS bedeutet bestanden; FAIL, NOT RUN mit Grund und BLOCKED sind keine Abnahme.

| Gate | Was gilt als PASS? | Negativbeispiel |
| --- | --- | --- |
| QG-01 Doku/Traceability | Generator aktuell; jede normative ID mit Verifikation und Feature verknüpft | fehlende Zuordnung stoppt die Prüfung |
| QG-02 Bedienbarkeit | reale Hauptwege mit Touch, Tastatur und Screenreader; Aussagen/Slots stabil | Fokusverlust oder ungewolltes Umordnen blockiert |
| QG-03 Offline/Recovery | Kaltstart, Audio, Export, Restore und Speicherfehler auf Pilotgerät geprüft | fehlende Stimme oder abgebrochener Schreibvorgang |
| QG-04 Herkunft/Datenschutz | Lizenzregister vollständig, synthetische Fixtures, keine ungewollte Übertragung | Asset ohne Lizenz; Audio versucht Netzverbindung |
| QG-05 Performance/Druck | geplante COM-04/EDU-01-Ziele gemessen, tatsächliche A4-Ausgabe verglichen | Netz aus, lange Labels, Graustufen |
| QG-07 Design und Nutzerführung | klickbarer Entwurf samt Designregeln vor Implementierung freigegeben; Hauptwege auf realen Geräten vor M1/Pilot geprüft | Kommunikation erfordert Editor, Kernfelder rücken um oder Fehler blockieren die Tafel |
| QG-06 Release | unabhängige Freigabeempfehlung, erfüllte MUST-Anforderungen, keine offenen Blocker | fehlender Nachweis verhindert Freigabe |
| QG-08 Plattformen und Browser | veröffentlichter Funktionsumfang pro Ziel belegt; eigenständiger App-Start bzw. URL-Einstieg, Offline-/Recovery- und Zugänglichkeitspfad geprüft | Web-Prototyp wird als installierbare App gewertet oder Browser löscht Daten ohne Hinweis und nachvollziehbare Wiederherstellbarkeit |

QG-01 ist als Repo-Prüfung vorhanden; QG-02 bis QG-08 sind Abnahmeanforderungen, derzeit nicht ausgeführt. Messprotokoll: Commit, App/OS/Gerät, Testfall, Rahmenbedingungen, erwartetes und beobachtetes Ergebnis, reproduzierbarer Nachweis. Keine personenbezogenen Nachweise im Repo.

Prüffälle und visuelle Leitplanken: [UI/UX-Design](../01-product/UI-UX-DESIGN.md).

Das [Best-in-Class-Abnahmeprofil](BEST-IN-CLASS-SPECIFICATION.md) konkretisiert die Qualitätsziele je Aufgabe. Für einen veröffentlichten Vergleich gilt der [Benchmark-Plan](COMPETITIVE-BENCHMARK-PLAN.md). Ein ungeprüfter Plattformpfad oder Anbieterbefund ist kein PASS.
