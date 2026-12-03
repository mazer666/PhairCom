# PhairCom · Anforderungs-Audit (Issue #2 · Coverage-Review)

**Quelle (alle öffentlich):** Issue #2 „M0A · Nutzungsabläufe und Anforderungen zur Freigabe ausarbeiten" (offen, Backlog, keine Kommentare), `AGENTS.md`, `docs/01-product/REQUIREMENTS-COVERAGE.md`, `docs/01-product/PRODUCT-REQUIREMENTS.md`, ergänzend zur Verankerung gelesen: `docs/05-quality/QUALITY-GATES.md`, `docs/05-quality/BEST-IN-CLASS-SPECIFICATION.md`, `docs/01-product/REQUIREMENTS-INDEX.md`, `docs/01-product/requirements-metadata.json`, Issues #15 und #16.
**Umfang:** 21 Bereiche der Abdeckungskarte gegen die 18 kanonischen IDs (COM-01…05, EDU-01…03, SYM-01/02, ACC-01, LOC-01, INT-01/02, GEN-01/02, PLT-01/02).
**Methode:** fokussierter Durchlauf, reine Dokumentausarbeitung, keine Implementierung. Veröffentlicht am 2026-12-03 direkt auf main (Owner-Anweisung: immer auf main, keine anderen Branches). Kein Issue-Kommentar, kein Anwendungscode.
**Teststatus:** alle 18 IDs stehen in `requirements-metadata.json` auf `"status": "Entwurf"` mit `"evidence": null` — es existiert kein einziger Abnahmenachweis, alle Produktprüfungen sind **NOT RUN**. Die *Repository*-Prüfungen wurden ausgeführt: `python3 scripts/generate_requirement_views.py --check` → `Requirement views: OK` (Exit 0); `python3 -m unittest discover -s tests -v` → 4 Tests, 0 Fehler (Exit 0), Stand `main` = `5d227fb`.

---

## 0 · Was der GitHub-Zugriff am Befund geändert hat

Die erste Fassung (nur über die drei angeforderten Dateien) behauptete, die in der Abdeckungskarte genannten Kennungen `QG-03…QG-08` und `BIC-AC` existierten nicht. **Das war falsch.** Die GitHub-Codesuche zeigt: sie stehen in `docs/05-quality/QUALITY-GATES.md` bzw. `BEST-IN-CLASS-SPECIFICATION.md`. Korrigiert und verschärft in L1 (unten).

---

## 1 · Die fünf größten Lücken

**L1 — Die Abdeckungskarte verwechselt Gate-Kennungen mit Anforderungs-IDs; zwei Gates sind verwaist.**
Sechs Bereiche (4, 14, 15, 16, 18, 19) verweisen nur auf **Qualitäts-Gates** (QG-03/05/06/07/08, BIC-AC), nicht auf Anforderungen: sie haben keinen Abnahmekriterium-Anker auf Produkt-ID-Ebene. Umgekehrt sind **QG-01 (Doku/Traceability) und QG-02 (Bedienbarkeit)** in der Karte **nirgends referenziert** — genau die Gates, die den fehlenden Zuordnungszwang bzw. Fokusverlust/Umordnen prüfen. Zusätzlich sagt `QUALITY-GATES.md` selbst: „QG-02 bis QG-08 sind Abnahmeanforderungen, **derzeit nicht ausgeführt**." Ergebnis: die Gates existieren, laufen aber nicht, und die Karte verwechselt Ebenen.
→ Empfehlung: zwei Ankerarten explizit trennen (Anforderungs-ID / Gate-ID), QG-01 und QG-02 in die Karte aufnehmen, Gate-Zuordnung je Bereich ergänzen.

**L2 — Keine Anforderung für die Stimme außer „verständliche Ausgabe" (Bereich 6/15).**
COM-04 fordert deutsche Ausgabe ohne Internet und p95 ≤ 800 ms, aber nicht: Sprachauswahl, Gerätefähigkeitscheck **vor** dem Pilot, regionale Aussprache, Ausgabe-Reihenfolge, Unterbrechen/Wiederholen, „Audiogerät verloren". Das sind genau die Alltagsfälle. QG-03/QG-04 adressieren nur einen Teil (fehlende Stimme, Abbruch).
→ `AUD-01` (Stimmprofil, Fähigkeitscheck, Fallback-Kette) und `COM-09` (Unterbrechen/Wiederholen/Ausgabereihenfolge).

**L3 — Keine Zuverlässigkeits-/Recovery-Anforderung (Bereich 16).**
Speicher voll, fehlerhafter Import, kein Audiogerät, Updateabbruch, wiederholte Eingaben, versehentliches Löschen stehen nur in der Karte; `QG-03` existiert, ist aber **nicht ausgeführt** und keine Anforderung.
→ `REL-01` (Recovery-Matrix als Abnahmegegenstand), `REL-02` (wiederholte Eingaben, Löschen mit Rückfrage/Undo).

**L4 — Datenhoheit zu unscharf, Lizenzregister nicht verankert (Bereich 13/14).**
LOC-01 verbietet Konto/Werbung/Telemetrie/Cloud, deckt aber Dateninventar, Speicherdauer der eigenen App, verständliches Löschen/Zurücksetzen, gemeinsam genutzte Geräte und Exportgrenzen nicht ab. Das Lizenzregister liegt in `QG-04` (Gate), nicht in einer Anforderung; `SYM-01` verlangt je Symbol ID/Autor/Quelle/Lizenz/Version/Reviewstatus, aber ohne Prozess-Anforderung für Herkunft und Austausch.
→ `PRV-01`, `PRV-02`, `SEC-01` (Sicherheitsmodell: Import-/Asset-Validierung, Inhaltsgrenzen, Meldeweg), `SEC-02` (Integrität/Signierung der Lieferartefakte).

**L5 — Plattform-, Update- und Supportpfade ohne Produktanforderung (Bereiche 17/18/20).**
PLT-01/02 sind je **ein** MUSS für sechs Ziele (5 Apps + Browser) — Supportgrenzen, native Bedienhilfen je Plattform, Web-Offline-Verhalten, Featureunterschiede, Update ohne Tafelverlust, Rückrollpfad, Meldeweg, EOL-Politik sind nirgends als Anforderung gefasst. QG-08 deckt nur „veröffentlichter Funktionsumfang pro Ziel" ab.
→ `PLT-03` (Plattformprofil-Matrix), `PLT-04` (Web-Grenzen, lokales Backup, fehlende Stimme sichtbar), `OPS-01` (Update/Migration/Rückroll), `OPS-02` (Versionsmatrix, Signierung), `DOC-01`, `DOC-02`.

### Offene Entscheidungen (Owner)
1. **Pilotgerät und Audiopfad:** COM-04 verlangt ein „bestätigtes Gerät"; welches Gerät, welcher Audiopfad, welche Stimme? Ohne das bleiben die P0-Abnahmen unprüfbar. (Muss vor M1 feststehen.)
2. **Gate- oder Anforderungsebene:** werden die sechs gate-verankerten Bereiche (4, 14, 15, 16, 18, 19) zusätzlich mit Anforderungs-IDs unterlegt (Empfehlung), oder wird bewusst bei Gates entschieden? Der aktuelle Zustand hat beides nicht.
3. **Mehrseitigkeit und zugängliches PDF** (Bereich 10): eigener Scope oder Teil von EDU-03?
4. **Zugangswege-Zusage** (Bereich 5): Schalter-/Blicksteuerung als Pilotkriterium mit Status „nicht implementiert" — verbindlich zugesagt oder nicht?
5. **Speicherfristen und Reset** (Bereich 13): Fristen je Datenklasse; wer entscheidet über gemeinsam genutzte Geräte?
6. **OBF/OBZ-Termin:** INT-01 nennt .obf/.obz „eigener Meilenstein", INT-02 setzt M2 voraus — bleibt M2 der einzige Termin?
7. **Ebenen-Zuständigkeit:** `requirements-metadata.json` ordnet PLT-01/02 dem Meilenstein **M3** zu, PLT-02 ist aber MUSS und im Zielumfang von #16 („fünf Apps plus Browser"). Ist die Web-Version bewusst M3, oder war die M3-Zuordnung nur ein Default? *(Diese Frage ist damit aus der ersten Fassung beantwortet — die Zuordnung ist M3, nicht M1.)*
8. **Freigabekriterium für Bereich 21:** welche Bedingung müsste eintreten, damit Live-Sync, Fotos, umfangreiche i18n oder KI verhandelbar werden? (Belegt Bedarf statt Trend.)

---

## 2 · Ergebnismatrix (21 Bereiche)

Spalten: **Bereich** · **vorhandene Anforderungs-ID** · **Gate-Anker** (real) · **Lücke** · **Vorschlag (bestehende ID oder neues Requirement)** · **Prio** · **Test / Prüfmethode** · **Meilenstein**.
Testspalte = **geplant, NOT RUN**. Bestehende IDs tragen die Verifikationsart aus `requirements-metadata.json`; neue Vorschläge nennen die geplante Prüfung.

| # · Bereich | Vorhandene ID | Gate | Lücke | Vorschlag | Prio | Test (geplant, NOT RUN) | Meilenstein |
|---|---|---|---|---|---|---|---|
| 1 · Nutzerprofile, Selbstbestimmung, Ein-/Ausstieg | GEN-01, GEN-02 | QG-02 | Bedienprofile fehlen; Rückweg zur Tafel bei fehlerhafter Einrichtung nicht gefordert | **neu GEN-03** Bedienprofile ohne Diagnosepflicht; **neu GEN-04** Rückweg/Recovery auf die Starttafel | P0 | GEN-01: Manueller Alltagstest (erwachsen + Schule). Neu: je 1 Profil-Aufgabe ohne Hilfestelle | M0 (Profil), M1 (Rückweg) |
| 2 · Kommunikative Absichten und Wortschatz | COM-01…05 | QG-02 | Nachweis der fünf Absichten je Vorlage; Texteingabe nur als „möglicher Weg" | **neu COM-06** je Vorlage mind. 1 Ausdruck pro Absicht (Ablehnen, Fragen, Kommentieren, Wünsche, Korrigieren) + ergänzende Texteingabe | P0 | COM-05: Aufgabenprobe + Slot-Regression. Neu: 5 Absichten × 4 Vorlagen, Kern-Slot-IDs vorher/nachher vergleichen | M1 |
| 3 · Raster, Auffindbarkeit, Eingabefehlertoleranz | COM-02, ACC-01 | QG-02 (nicht in Karte) | Zoom, Rotation, kleine Displays, Zwischenzustände, wiederholte/versehentliche Aktivierung | **neu COM-07** Sichtbarkeit/Zwischenzustände ohne Fokus- oder Positionssprung; **neu COM-08** Verhalten bei Zoom/Rotation/kleinem Display | P0 | COM-02: Gerätetest + Regression. Neu: Zelle ausblenden → Neustart → Rotation → Tafelnwechsel, Positionen und Fokus vergleichen | M1 |
| 4 · Visuelle Qualität und Interaktionsdesign | — (nur QG-07) | QG-07 | Zustandssystem (Fokus vs. Auswahl), Ausfallhinweise, Editor-/Startpfade, Nutzertest auf 3 Geräten | **neu VIS-01** Komponenten- und Zustandsmodell (normal/aktiv/fokussiert/deaktiviert/Fehler); **neu VIS-02** Nutzertest Kern auf Handy/Desktop/Browser | P0 | VIS-01: Komponentenreview je Zustand (koinzident mit #15 Designbibliothek); VIS-02: je 2 Lehrkräfte + 1 Erwachsener, Kernaufgabe ohne Abhilfe | M1 |
| 5 · Barrierefreiheit und alternative Eingaben | ACC-01 | QG-02 | Bildschirmtastatur, Vergrößerung, Schalter/Blicksteuerung, Fokusreihenfolge nicht zugesagt | **neu ACC-02** Zugangswege je Zielprofil mit Status „zugesagt / nicht implementiert / geprüft" + Prüfprotokoll | P0 (Prüfung), P1 (Scope) | ACC-01: Manueller Zugangstest (Hauptwege auf Pilotgerät + Desktop, Tastatur/Screenreader, 200 % Zoom, Bildschirmtastatur) | M1 |
| 6 · Sprache, Stimmführung und Ausfall | COM-03, COM-04 | QG-03, QG-04 | Sprachwahl, Gerätefähigkeitscheck vor Pilot, regionale Aussprache, Ausgabe-Reihenfolge, Unterbrechen/Wiederholen, verlorenes Audiogerät | **neu AUD-01** Stimmprofil + Fähigkeitscheck vor Pilot + Fallback-Kette; **neu COM-09** Unterbrechen/Wiederholen/Ausgabereihenfolge | P0 | COM-04: Offline-Gerätetest + Benchmark (p95 ≤ 800 ms). Neu: Gerät ohne lokale Stimme → Zeichenansicht nutzbar + Hinweis; Audiogerät trennen | M0 (Fähigkeitscheck), M1 |
| 7 · Deutschsprachige UI und Mehrsprachigkeit | SYM-01 | — | UI-Sprache, Beschriftung, Sprechtext, Wortsuche und Stimme nicht getrennt modelliert | **neu I18N-01** fünf getrennte Sprachdimensionen mit je eigenem Änderungsweg; Erweiterung ohne Neuanlage der Kernfelder | P0 (Trennung), P1 (de-AT-Ausbau) | Neu: de-AT vs. en-US-Schablone — nur UI-Sprache wechseln, Feld-IDs unverändert | M1 |
| 8 · Piktogramme, Auffindbarkeit und Rechte | SYM-01, SYM-02 | QG-04 | Grammatik/Mehrdeutigkeit, Duplikate, wiederkehrende Fehlinterpretationen, Graustufen-Umkehr, Versions-/Lizenzmanifest, Asset-Austausch ohne Referenzverlust | **neu SYM-03** Grammatik- und Duplikatregeln je Begriff; **neu SYM-04** Manifest mit Version/Lizenz/Herkunft/Reviewstatus + Asset-Austausch ohne Referenzverlust | P0 (Manifest), P1 (Grammatik) | SYM-01: Manifest- und Verständlichkeitstest; SYM-02: moderierte Aufgabenprobe + Darstellungsprüfung (2 Größen, Graustufen) | M1 |
| 9 · Vorlagen, Editor und Schutz der aktiven Tafel | EDU-01, EDU-02, GEN-02 | — | Entwurf/aktiv/verworfen, Undo, Änderungsvorschau, quittiertes Löschen, Duplizierung | **neu EDU-04** Lebenszyklus Entwurf→aktiv→verworfen mit Undo, Vorschau, quittiertem Löschen, Duplizierungssemantik | P0 | EDU-01: Aufgabentest + Benchmark (2 Lehrkräfte, A4-Fassung ≤ 2 min). Neu: Lösch-/Duplizierungsablauf, aktive Tafel unverändert | M1 |
| 10 · Druck, Dokumentexport, analoge Reserve | EDU-03 | QG-05 | Prüftafeln, Druckprofile, Mehrseitigkeit, Randfälle langer Beschriftungen, maßstabsgetreue Ausgabe, zugängliches PDF offen | **neu EDU-05** Druckprofil + Mehrseitigkeits-/Überlaufregeln (A4 Farbe + Graustufen) | P1 | EDU-03: Physischer Drucktest (Tablet ↔ A4, kein Abschnitt bei langen Labels) | M1 (A4), M2 (PDF, offen) |
| 11 · Offline, lokale Ablage, Gerätewechsel | LOC-01, PLT-01, PLT-02 | QG-03 | Speicherklassen, Backup-Namensregeln, Restore-/Migrationsgrenzen, Speicherdruck, Neustart bei Schreibabbruch, Pfad zur letzten gültigen Tafel | **neu LOC-02** Ablage- und Backup-Modell mit Namensregeln und Restore-Grenzen; **neu LOC-03** Speicherdruck + Wiederherstellung nach Schreibabbruch | P0 | LOC-01: Offline- und Restore-Gerätetest (Flugmodus, Neustart, Speicher voll, Abbruch im Schreiben, Restore auf 2. Installation) | M1 |
| 12 · Dateiformate und Interoperabilität | INT-01, INT-02 | — | Versionspolitik, Importgrößen, unbekannte Felder, Untertafeln, eingebettete Assets, Verlustwarnung, unabhängige Rundläufe | **neu INT-03** Importvalidierung mit Verlustwarnung vor Import (unbekannte Felder, Untertafeln, Assets, Fern-Asset-Ablehnung); **neu INT-04** Formatversionierung + Migrationsgrenze | P0 | INT-01: Format-Rundlauf + Negativtest (beschädigtes Paket, unbekanntes Feld, Fern-Asset, kein Import schrift). INT-02: Fremdtool-Rundlauf OBF/OBZ in M2 | M1 (INT-01), M2 (INT-02/04) |
| 13 · Datenschutz und Datenhoheit | LOC-01 | QG-04 | Dateninventar je Pfad, Speicherdauer, verständliches Löschen/Zurücksetzen, gemeinsames Gerät, Exportgrenzen | **neu PRV-01** Dateninventar + Speicherdauer je Datenklasse; **neu PRV-02** Löschen/Reset/Gerätteilung/Exportgrenzen | P0 | Neu: Netzwerk-Check auf Voice- und Exportpfad (kein ausgehender Verkehr), Reset vollständig, geteiltes Gerät getrennt, Exportgrenzen sichtbar | M1 |
| 14 · Sicherheit und Lieferkette | — (nur „Sicherheitsmodell", QG-04) | QG-04, QG-06 | Import-/Asset-Validierung, Grenzen eingebetteter Inhalte, Abhängigkeitsherkunft, Artefaktintegrität, vertraulicher Meldeweg | **neu SEC-01** Sicherheitsmodell (Import-/Asset-Validierung, Inhaltsgrenzen, Lizenzregister, Meldeweg); **neu SEC-02** Integrität und Signierung der Lieferartefakte | P0 (Validierung), P1 (Lieferkette) | Neu: Schadpaket-/Bomben-Paket-Test, Asset ohne Lizenz, Signaturprüfung des Artefakts | M1 (SEC-01), M3 (SEC-02) |
| 15 · Geschwindigkeit und Ressourcen | COM-04, EDU-01 | QG-05 | Kaltstart, UI-Rückmeldung, Such- und Druckdauer, RAM-/Speicherbudget für benannte Mindestgeräte; Latenz nicht über Profile mitteln | **neu PERF-01** Budgets (Kaltstart, Suche, Druck, RAM) je benanntem Mindestgerät, Messung je Profil | P0 (Pilotgerät), P1 (weitere Profile) | COM-04/EDU-01: Offline-Gerätetest und Benchmark. Neu: Messung je Profil, p95 statt Mittelwert | M0 (Messung), M1 |
| 16 · Zuverlässigkeit und Nutzerfehler | — (nur QG-03) | QG-03 | Recovery-Matrix (Speicher voll, fehlerhafter Import, kein Audiogerät, Updateabbruch, wiederholte Eingaben, Löschen) | **neu REL-01** Recovery-Matrix je Fehlerfall mit definiertem Übergang; **neu REL-02** wiederholte Eingaben und versehentliches Löschen mit Rückfrage/Undo | P0 | Neu: jede Zeile der Matrix ohne Netz und mit synthetischen Tafeln durchspielen | M1 |
| 17 · Plattformen und Browser | PLT-01, PLT-02 | QG-08 | Supportgrenzen, native Bedienhilfen je Plattform, Daten-/Sprachpfade, Auslieferung je Profil; Web-Featureunterschiede nicht transparent | **neu PLT-03** Plattformprofil-Matrix (sechs Ziele, Supportgrenzen, Bedienhilfen, Daten-/Sprachpfade); **neu PLT-04** Web-Grenzen, lokales Backup, fehlende Stimme sichtbar, kein stiller Cloud-Fallback | P0 (Matrix), P1 (je weitere Plattform) | PLT-01: Installations- und Offline-Gerätetest je Zielplattform. PLT-02: Browsermatrix, Offline- und Wiederanlauftest. Zu liefern nach #16 | M1 (Matrix), M3 (Rollout) |
| 18 · Updates, Distribution und Betrieb | — (nur QG-06/08) | QG-06, QG-08 | Signierung, Installieren/Deinstallieren, Update ohne Tafelverlust, Datenabwärtskompatibilität, Versionsmatrix, Web-Offline-Assetwechsel, Rückrollpfad; Store-Regeln erst beim Release | **neu OPS-01** Update- und Migrationspfad ohne Tafelverlust + Rückroll; **neu OPS-02** Versionsmatrix und Signierung/Integrität je Release | P1 | Neu: Update über 2 Versionen, Deinstallation mit Datenverhaltenshinweis, Rückrolltest, Versionsmatrix-Abgleich | M3 |
| 19 · Qualitätsnachweis und verantwortlicher Pilot | — (nur BIC-AC, QG) | QG-01, QG-02, QG-06 | Keine Trennung technische Prüfung ↔ moderierte Nutzungsaufgabe; Pilotfreigabe über Selbsterklärung statt Evidenz; Messprotokoll (Commit, Gerät, Testfall) nicht als Anforderung verankert | **neu QA-01** Nachweismatrix: technische Prüfung und moderierte Nutzungsaufgabe getrennt, Messprotokoll-Pflichtfelder; **neu QA-02** Pilotfreigabekriterien nach Evidenz | P0 (Nachweismatrix), P1 (Pilotkriterien) | Neu: 2 moderierte Szenarien (erwachsen + Unterricht) protokolliert, Kriterienliste vorab fixiert | M1 |
| 20 · Dokumentation, Projektbetrieb und Support | — (nur „Projektstandards") | — | Rollenbezogene Einstiegshilfen, Tastatur-/Restore-Hilfe, offline nutzbare Hinweise, Meldeweg, EOL-/Supportpolitik, Beitragshilfe | **neu DOC-01** Einstiegshilfen je Rolle, offline verfügbar, inkl. Tastatur- und Restore-Hilfe; **neu DOC-02** Support-/Meldeweg und EOL-Politik | P1 | Neu: Hilfe offline öffnen ohne Netz; Meldeweg-Test je Plattform | M1 (DOC-01), M3 (DOC-02) |
| 21 · Bewusst spätere Bereiche | — (korrekt ohne ID) | — | Live-Sync, persönliche Fotos, Schalter-/Blicksteuerung, umfangreiche i18n, optionale KI — ohne Bedarfsnachweis, ohne M1-Zusage | **keine Anforderung**; Bedarfs- und Freigabekriterium als Prozessregel (NON-MVP-01), kein Produkt-Requirement | später | Review-Kriterium je Meilenstein | nach M3 |

**Zählung:** 18 kanonische IDs genutzt; 6 Bereiche ohne Anforderungs-ID (nur Gate-Anker); **QG-01 und QG-02 ohne Bereichsverweis** (verwaist); 30 neue Vorschläge (P0: 22, P1: 7, später: 1), keine Doppelung, keine vergebene ID.

---

## 3 · Was die neue Metadaten-Quelle zusätzlich zeigt

`requirements-metadata.json` ist das maschinenlesbare Register der 18 IDs (Status, Feature, Meilenstein, Verifikation, Evidence). Daraus folgt:

- **Alle 18 stehen auf `"status": "Entwurf"` mit `"evidence": null`.** Es gibt keinen einzigen belegten Abnahme- und keinen negativen Testfall. Nach der eigenen Gate-Regel („Ein Gate braucht einen positiven Nachweis und einen Negativfall, der wirklich fehlschlägt") ist der gesamte Stand **NOT RUN**.
- **Neue IDs brauchen zwingend Registereinträge.** `QG-01` verlangt „jede normative ID mit Verifikation und Feature verknüpft" — jede der 30 Empfehlungen braucht daher einen Eintrag in `requirements-metadata.json` (area, feature, milestone, verification) plus eine Feature-Datei F-01…F-07. Ohne das wäre die Karte nach eigener Regel ungültig.
- **Meilenstein-Zuordnung aus dem Register:** alle IDs M1 außer INT-02 (M2) und PLT-01/PLT-02 (M3). GEN-01 ist dem Bereich „Editor und Druck" (F-03) zugeordnet, obwohl die Anforderung selbst den Kern „Kommunikation ohne Schulbezug" trägt — der Bereichsname im Register ist unpräzise (Hinweis an das Register, keine neue ID).
- **Verifikationsarten bereits benannt** (Quelle der Testspalte): End-to-End (COM-01/03, EDU-02, GEN-02), Gerätetest + Regression (COM-02), Offline-Gerätetest + Benchmark (COM-04), Aufgabenprobe + Slot-Regression (COM-05), Aufgabentest + Benchmark (EDU-01), Physischer Drucktest (EDU-03), Manueller Alltagstest (GEN-01), Manueller Zugangstest (ACC-01), Manifest- und Verständlichkeitstest (SYM-01), moderierte Aufgabenprobe + Darstellungsprüfung (SYM-02), Offline- und Restore-Gerätetest (LOC-01), Format-Rundlauf + Negativtest (INT-01), Fremdtool-Rundlauf OBF/OBZ + Negativtest (INT-02), Installations-/Browsermatrix (PLT-01/02).

## 4 · Querverweise #15 und #16 (vom Issue gefordert)

- **#15 (Optik/UX-Entwurf):** liefert die Designbibliothek (Tokens, Zustände normal/aktiv/fokussiert/deaktiviert/Fehler) und die klickbaren Abläufe. → **VIS-01** ist ohne #15 nicht prüfbar; #15 verweist Anforderungsänderungen ausdrücklich an #2, also keine Parallelbearbeitung. Zuordnung: VIS-01 → #15, VIS-02 → #15-Abnahmeplan, ACC-01/ACC-02 → #15-Prüfmerkmale (Kontrast WCAG 2.2 AA, Fokusführung, ohne Farbe/ohne Ton).
- **#16 (Plattformarchitektur):** liefert die Sechs-Ziel-Matrix (Download/Store bzw. Web-Einstieg, OS-/Browserspanne, Offline-Start, lokale Stimme, Zugangswege, Datei-/Druckintegration, Update/Recovery). → **PLT-03** ist die Anforderungsspiegelung dieser Matrix; offene Produktfragen aus #16 gehören an #2. PLT-01/02 bleiben M3.

## 5 · Empfohlene Reihenfolge

1. **Entscheidungen 1, 2, 3 und 5 beantworten** (Pilotgerät, Gate- vs. Anforderungsebene, PDF/Mehrseitigkeit, Speicherdauer) — ohne diese sind die P0-Abnahmen nicht prüfbar.
2. **P0-Nachschub veröffentlichen und registrieren:** GEN-03/04, COM-06…09, VIS-01/02, AUD-01, ACC-02, I18N-01, SYM-03/04, EDU-04, LOC-02/03, INT-03/04, PRV-01/02, SEC-01, PERF-01, REL-01/02, PLT-03/04, QA-01 — jeweils mit Eintrag in `requirements-metadata.json` und Feature-Zuordnung.
3. **P1 nachziehen:** EDU-05, SYM-03-Ausbau, SEC-02, OPS-01/02, PLT-04-Ausbau, DOC-01/02.
4. **Abdeckungskarte neu erzeugen:** zwei Ankerarten (Anforderung / Gate), QG-01 und QG-02 verankern, je Bereich Nicht-Umfang und verantwortliche Rolle, Status aus dem Register statt Handtext.

## 6 · Offen / nicht ausgeführt

- **Gelesen:** Issue #2 (offen, Backlog, **0 Kommentare**), AGENTS.md, REQUIREMENTS-COVERAGE.md, PRODUCT-REQUIREMENTS.md; ergänzend QUALITY-GATES.md, BEST-IN-CLASS-SPECIFICATION.md, REQUIREMENTS-INDEX.md, requirements-metadata.json, Issues #15 und #16. Alles öffentlich.
- **Nicht gelesen:** `docs/00-governance/*` (PROJECT-STANDARDS, REQUIREMENTS-METHOD, AGENT-ROLES), `docs/03-features/*` (F-01…F-07), `docs/01-product/SCHOOL-PILOT.md`, `docs/01-product/UI-UX-DESIGN.md`, `docs/01-product/USER-JOURNEYS.md`, `docs/05-quality/COMPETITIVE-BENCHMARK-PLAN.md`, Repo-Code, PRs, übrige Issues.
- **Ausgeführt (Repo-Ebene):** Repo geklont; Generator-Check und Unit-Tests lokal grün (siehe Teststatus oben), konform mit `.github/workflows/docs-check.yml`.
- **Nicht ausgeführt (Produktebene):** alle Geräte-, Nutzungs- und Abnahmeprüfungen der 18 IDs sowie QG-02 bis QG-08 — kein Produktcode, keine Geräte, keine moderierten Nutzungsaufgaben. Diese bleiben NOT RUN mit diesem Grund.
- **Veröffentlicht:** dieses Dokument liegt als `docs/01-product/COVERAGE-REVIEW.md` auf `main` (Commit direkt auf `main`, Owner-Anweisung: immer gleich auf main, keine andere Branches). Kein PR, kein Branch, kein Issue-Kommentar, kein Anwendungscode. `REQUIREMENTS-COVERAGE.md`, `REQUIREMENTS-INDEX.md` und `requirements-metadata.json` wurden **nicht** angefasst - die Karte vergibt keine IDs, die Vorschläge sind Empfehlung.
- **Abgrenzung:** Das Issue verlangt einen PR; der Owner hat stattdessen die direkte Ablage auf `main` vorgegeben (Commit `5d227fb` „Align PhairCom orchestration with direct main delivery" bildet das ab). Nach Aufnahme der Empfehlungen sind `REQUIREMENTS-COVERAGE.md`, `requirements-metadata.json` und die generierten Ansichten neu zu erzeugen — der Generator bricht ab, sobald eine ID ohne Metadaten- und Feature-Eintrag steht.

*Entwurf im Rahmen von Issue #2; Priorisierung, ID-Vergabe und Baseline-Freigabe liegen bei der Projektleitung (#6).*
