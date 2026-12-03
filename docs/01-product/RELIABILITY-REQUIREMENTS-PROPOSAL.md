# PhairCom · Zuverlässigkeits-Anforderungen (Vorschlag zu Issue #2)

**Status:** Entwurf, 3. Dezember 2026. Reine Spezifikationsarbeit — keine Implementierung, keine Änderung an der kanonischen Baseline (`PRODUCT-REQUIREMENTS.md`, `requirements-metadata.json`, `REQUIREMENTS-COVERAGE.md` unverändert).
**Prüfstatus:** alle Prüfungen unten sind **geplant, NOT RUN**. Kein Gerätetest, kein Nutzungstest, kein Abnahmenachweis.
**Bezug:** Issue #2, `AGENTS.md`, `PRODUCT-REQUIREMENTS.md`, `COVERAGE-REVIEW.md`, F-02/F-05/F-07.
**ID-Hinweis:** `REL-03…REL-08` sind **Vorschläge**; `REL-01`/`REL-02` nennt das Coverage-Review bereits. Vergabe und Prioritätsbestätigung liegen bei der Projektleitung (#6).

## 1 · Lokale Stimme fehlt oder Audio fällt während der Nutzung aus

**Lücke.** COM-04 sichert die Zeichenansicht nur als **Ausgangslage** ab. Offen bleibt der Alltagsfall, in dem die Stimme **während** der Stunde ausfällt (Audiogerät getrennt, Stimme deaktiviert, Systemaudio blockiert): Was bleibt bedienbar, was erfährt das Kind, was bestätigt die Begleitperson? Ebenso ungeregelt ist die unbeabsichtigte Wiederholung — gehaltenes Feld, Doppeltipp oder nachlaufender Auftrag können dieselbe Äußerung mehrfach auslösen. F-07 verlangt bereits „kein Cloud-Fallback“; keine beobachtbare Anforderung sichert das ab.

**REL-03 (MUSS).** Fällt die lokale Stimme aus oder wird das Audiogerät getrennt, bleibt die Tafel vollständig bedienbar: alle Felder aktiv, Auswahl und Navigation unverändert, sichtbarer nicht-modaler Hinweis mit Ursache. Kein Netzzugriff, kein Cloud-Fallback, keine nachgeladene Online-Stimme.

**REL-04 (SOLL).** Eine Ausgabe startet höchstens einmal je bewusster Auslösung; Auslöseereignisse werden entprellt, gehaltenes oder doppeltes Tippen erzeugt keine zweite Sprachausgabe. Eine laufende Ausgabe ist abbrechbar.

**Priorität/Meilenstein.** REL-03: P0, M1 (COM-04 und PLT-02 tragen das Audio-Pilotkriterium). REL-04: P1, M1.

**Abnahme (geplant, NOT RUN — Gerätetest mit synthetischen Tafeln, ohne Netz).**
- *Positiv (REL-03):* **Given** Tafel mit sechs Feldern und lokale Stimme, **When** das Audiogerät während der Nutzung getrennt wird, **then** bleibt die Tafel bedienbar, der Hinweis ist sichtbar, und das Gerät protokolliert keinen ausgehenden Verbindungsversuch.
- *Negativ (REL-03):* **Given** deaktivierte Systemstimme, **When** ein Feld aktiviert wird, **then** wird keine Remote-Stimme genutzt und der Inhalt nicht durch eine Fehlermeldung ersetzt.
- *Positiv (REL-04):* **Given** laufende Ausgabe, **When** die Zelle zweimal schnell aktiviert wird, **then** wird nur einmal gesprochen.
- *Negativ (REL-04):* **Given** laufende Ausgabe, **When** abgebrochen, **then** endet die Wiedergabe; Tafelansicht und Fokusposition bleiben unverändert.

**Offene Entscheidung.** Hinweistext und Abbruch-Semantik (dezente Statuszeile statt Dialog)? Werden Feldklick und Satzleiste gleich behandelt? Welches Pilotgerät und welcher Audiopfad sind Referenz?

---

## 2 · Speicher voll, Schreibabbruch oder ungültiger Import

**Lücke.** LOC-01 verlangt explizites Backup und Wiederherstellung, nennt aber weder Speicherdruck noch abgebrochenen Schreibvorgang. INT-01 verlangt, beschädigte oder unbekannte Pakete „mit klarer Fehlermeldung abzulehnen, ohne bestehende Tafeln zu ändern“ — die einzige Aussage zur Fehlertoleranz, und sie endet beim Import. F-05 nennt „unterbrochene Speicherung darf den letzten gültigen Stand nicht verlieren“ nur als Abnahmeszenario, ohne ID. Es fehlt eine prüfbare Zusage gegen stillen Datenverlust und ein definierter Weg zurück zur letzten gültigen Tafel.

**REL-05 (MUSS).** Reicht der Speicher nicht aus oder wird ein Schreibvorgang abgebrochen, bleibt die letzte gültige Tafel unverändert erhalten und jederzeit startbar. Die App meldet den Zustand sichtbar und benennt den nächsten Schritt (Speicher freiräumen, anderes Ziel, Wiederherstellung). Ein Teil- oder Blindzustand wird nicht als gültige Tafel gespeichert.

**REL-06 (MUSS).** Ein ungültiger Import wird vollständig abgewiesen: keine bestehende Tafel wird verändert, kein Teilstand entsteht, die Rückmeldung nennt den Grund (unbekanntes Feld, fehlendes Symbol, beschädigtes Paket, Fern-Asset). Der Import ist danach **explizit** wiederholbar — nie automatisch, nie still.

**Priorität/Meilenstein.** REL-05: P0, M1. REL-06: P0, M1 (buildet auf INT-01 auf; die Wiederholbarkeit berührt INT-02 in M2, bleibt aber unabhängig prüfbar).

**Abnahme (geplant, NOT RUN — Offline-Gerätetest mit synthetischen Tafeln und Testpaketen).**
- *Positiv (REL-05):* **Given** gespeicherte Tafel und Gerät mit zu wenig Speicher, **When** eine Änderung gespeichert wird, **then** bleibt die vorherige Fassung startbar, und die Meldung nennt Speicherdruck und nächsten Schritt.
- *Negativ (REL-05):* **Given** abgebrochener Schreibvorgang, **When** die App neu startet, **then** öffnet sich die letzte gültige Tafel; kein leerer oder beschädigter Zustand wird angeboten.
- *Positiv (REL-06):* **Given** bestehende Tafel, **When** ein Paket mit unbekanntem Feld importiert wird, **then** bleibt die Tafel unverändert und es entsteht kein zusätzlicher Tafeleintrag.
- *Negativ (REL-06):* **Given** dasselbe Paket, **When** der Import erneut angestoßen wird, **then** erfolgt der zweite Versuch nur nach sichtbarer Rückmeldung; kein automatischer Wiederholungsversuch.

**Offene Entscheidung.** Wie groß ist die Reserve vor dem Schreiben (Schwellwert, ab dem gesperrt wird)? Wird Speicherdruck je Betriebssystem gemeldet oder app-intern? Führender Kandidat für den Restore-Weg: lokales, rotierendes Snapshott-Set — Generationenzahl und Speicherort (Gerät oder exportierte Datei) sind zu entscheiden. Darf Restore nur aus app-eigenem Backup kommen oder aus beliebigen Dateien?

---

## 3 · Update oder Migration unterbrochen

**Lücke.** PLT-01/02 verlangen Start ohne Browser für sechs Ziele, PLT-02 zusätzlich Offline-Betrieb im Browser. PLT-01 nennt „Datenmigration“ nur als nachzuweisende Eigenschaft, ohne Anforderung an den unterbrochenen Fall; F-07 verlangt lediglich „unterbrochenes Update und fehlende Berechtigung als Negativfälle; bestehende Nutzerdaten schützen“. Es fehlen drei Dinge: die **getrennte Behandlung** von installierten Apps und Browser-Cache (zwei verschiedene Speicher- und Updatepfade, bisher nur getrennt genannt), der Wiederanlauf nach abgebrochenem Update und ein verträglicher Rückweg (Rückroll), wenn die neue Version die Daten nicht lesen kann. INT-02 verschärft das für M2: Fremdsoftware muss weiterhin mit den Daten umgehen können, was Rückwärtskompatibilität voraussetzt.

**REL-07 (MUSS).** Ein unterbrochenes Update oder eine unterbrochene Migration führt zu einem deterministischen Wiederanlauf: Die App startet in einen klar benannten, reparierbaren Zustand und verweigert den Regelbetrieb erst nach dem Angebot „Fortsetzen“ oder „Zurücksetzen auf den letzten kompatiblen Stand“. Nutzerdaten (Tafeln, Symboleinstellungen, Vorlagen) bleiben in jedem Zustand erhalten; nichts wird gelöscht oder überschrieben.

**REL-08 (MUSS).** Installierte Apps und Browser-Cache werden getrennt behandelt und getrennt aktualisiert: Ein App-Update verändert niemals Browserdaten, ein Wechsel des Browser-Offline-Stands niemals eine installierte App. Beide Ziele bieten einen eigenen, benannten Backup- und Restore-Weg; der Browser-Cache ist vor Verlust durch Browser- oder Gerätewechsel geschützt.

**Priorität/Meilenstein.** REL-07: P1, M1 (PLT-01 nennt Datenmigration); Browser-Anteil REL-08: P1, M3 (PLT-02 liegt laut Register in M3). **Rückroll:** SOLL, M3.

**Abnahme (geplant, NOT RUN — Update über zwei Versionen je Zielprofil; mangels freigegebener Plattform und Gerät heute nicht ausführbar).**
- *Positiv (REL-07):* **Given** installierte App mit Nutzerdaten, **When** ein Update während der Migration abgebrochen wird, **then** startet die App in einem benannten Zustand, bietet „Fortsetzen“ an und erhält die Nutzerdaten vollständig.
- *Negativ (REL-07):* **Given** Datenstand, den die neue Version nicht lesen kann, **When** der Start erfolgt, **then** verweigert die App den Regelbetrieb, bietet „Zurücksetzen auf den letzten kompatiblen Stand“ an und verliert keine Tafel.
- *Positiv (REL-08):* **Given** installierte App und Browserprofil mit eigener Tafel, **When** die App aktualisiert wird, **then** ist die Browser-Tafel unverändert; umgekehrt bleibt die Installation beim Zurücksetzen des Browser-Stands unverändert.
- *Negativ (REL-08):* **Given** Gerät mit knappem Speicher, **When** der Browser-Offline-Stand vorbereitet wird, **then** meldet die Web-Version die Speichergrenze sichtbar und bietet den lokalen Backup-Weg an, bevor Daten verloren gehen können.

**Offene Entscheidung.** Wie lang gilt eine Version als „letzter kompatibler Stand“ (Generationen, Zeitfenster)? Wird der Rückrollpfad je Ziel (App-Store, Paketmanager, Browser) technisch angeboten — und falls nein, wie wird das für Nutzende und Schul-IT sichtbar? Nutzen Snapshott-Dateien (REL-05) und Update-Rückrollback dieselbe Speicherbasis? Ist geräteübergreifender Restore über die sechs Ziele Teil des MVP (INT-02, M2) oder eigener Scope?

---

## Abgrenzung und nächste Schritte

- **Nicht geändert:** Produktbaseline, Register, Abdeckungskarte, Feature-Dateien. Die sechs Vorschläge sind Empfehlungen im Sinne des Issues.
- **Abhängigkeiten:** REL-03/04 setzen die Pilotgeräte- und Audiopfad-Entscheidung voraus, REL-08 die Zielpriorisierung aus #16.
- **Reihenfolge:** Pilotgerät- und Audiopfad-Entscheidung zuerst, dann REL-03/05/06 (P0, M1), danach REL-04/07/08 (P1).
- **Für die Baseline:** IDs vergeben, Registereinträge ergänzen, Feature-Zuordnung F-02 (Stimme), F-05 (Daten), F-07 (Auslieferung); danach Index und Matrix über `scripts/generate_requirement_views.py` neu erzeugen.

*Entwurf im Rahmen von Issue #2. Priorisierung, ID-Vergabe und Baseline-Freigabe liegen bei der Projektleitung (#6).*
