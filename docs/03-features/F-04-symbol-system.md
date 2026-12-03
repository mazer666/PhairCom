# F-04 · Symbolsystem

**Status:** Entwurf v0.2, nicht freigegeben. **Tests:** NOT RUN. **Rolle:** Symbolsystem und QA. **Meilenstein:** M1. **IDs:** SYM-01, SYM-02.

## Zweck und Nicht-Umfang

F04 definiert das de-AT-Lieferziel für das Symbolsystem, die Nachvollziehbarkeit seiner Herkunft und die Prüfung kritischer Symbole. Nicht-Umfang sind automatisch in der App erzeugte Symbole, Übersetzung in weitere Sprachen und die endgültige rechtliche Freigabe der Symbolgestaltung. Der Kernwortschatz ist unabhängig von Alter, Diagnose und Setting nutzbar.

Mehrsprachige Inhalts- und Sprachpakete sind als [separater Erweiterungsentwurf](F-03-visual-routines-and-locales.md#ausbaufähige-sprachen-und-pakete) beschrieben; der de-AT-Symbolbestand und seine Abnahme bleiben davon unabhängig.

## Verhalten und technische Grenzen

Das Lieferziel umfasst 48 Begriffe: ungefähr 24 kontextübergreifende und 24 situative Begriffe, zunächst für den Schulpilot. Jeder Begriff besitzt eine stabile ID, eine sichtbare Beschriftung, einen Sprechtext, Suchvarianten sowie nachvollziehbare Herkunft. Die Suche muss „Jause“, „Toilette/Klo“ und „Pause“ zu den vereinbarten Treffern führen. Die exakte Zuordnung dieser Begriffe zu den Zieltreffern bleibt offen und darf nicht angenommen werden.

Symbole müssen auch in Graustufen unterscheidbar sein. Kritische und leicht verwechselbare Symbole werden vor Freigabe kontextbezogen geprüft. Verwechslungsfolgen können Korrektur oder eine klar erkennbare Alternative erfordern.

## Performance

Zielprofil: Gemessen wird getrennt von Suchanfrage bis zum stabilen Trefferbild und vom Öffnen des Editors bis zum verfügbaren Symbolbestand, einschließlich kalter und warmer Läufe. Ein konkreter Zeit- oder Mengengrenzwert wird nicht ohne Messpunkt erfunden. Vor Abnahme sind ein messbarer Startzustand, ein geeigneter Zielwert und das Testgerät festzulegen.

## Bedienung, Fehler und Wiederherstellung

Die Suche berücksichtigt Beschriftung und vereinbarte Suchvarianten. Sprechtext, sichtbares Label und Suchvarianten sind getrennte Felder. Eine revidierte Grafik behält ihre Begriff-ID; der Versionswechsel und der Retest werden dokumentiert. Fehlende Pflichtangaben im Liefermanifest verhindern die Aufnahme eines Symbols in den abnahmefähigen Bestand. Wird ein Symbol während einer Prüfung geändert, erhält es eine neue Version und muss erneut geprüft werden.

## Datenschutz, Rechte und Austausch

Je ausgeliefertem Symbol werden ID, Autor, Quelle, Lizenz, Version und Reviewstatus dokumentiert. Unklare Lizenzangaben sind als offener Prüfpunkt zu behandeln. Die rechtliche Bewertung einzelner Lizenzen erfolgt separat; dieser Entwurf erteilt keine Rechtefreigabe. Export und Import der Symbole richten sich nach F06. Die Suche bleibt lokal. Im Paket enthaltene vorbereitete Sprechtexte gehören zur exportierten Tafel; die aktuelle Äußerung gehört nicht zum Symbolbestand.

## Abnahme

Alle Testfälle sind NOT RUN. Eine Freigabe setzt einen vollständigen, nachvollziehbaren Lieferumfang und die erfolgreiche Wiederholungsprüfung verwechselter kritischer Symbole voraus.

### F04-AC-01 · SYM-01

- Vorbedingung: Der de-AT-Lieferbestand enthält die vorgesehenen 48 Begriffe mit allen Pflichtmetadaten.
- Handlung: Manifeste werden auf ID, Autor, Quelle, Lizenz, Version und Reviewstatus geprüft; anschließend wird nach „Jause“, „Toilette“, „Klo“ und „Pause“ gesucht. Symbole werden in Graustufen betrachtet.
- Erwartung: Die vier Eingaben führen zu den vereinbarten Treffern; jedes Symbol besitzt vollständige Metadaten und ist in Graustufen nachvollziehbar.
- Methode/Zielprofil: Automatisierte Manifestprüfung ergänzt durch manuelle Sichtprüfung; kein Zeitgrenzwert, bis ein Messpunkt festgelegt ist.
- Evidenz: Manifest, Prüfbericht, Suchprotokoll, Screenshots der Graustufendarstellung und offene Zieltrefferdefinition.

### F04-AC-02 · SYM-02

- Vorbedingung: Kritische Symbole sowie die Paare Hilfe/Stopp und Pause/Fertig liegen in zwei vereinbarten Größen und in Graustufe vor.
- Handlung: In jedem relevanten Kontext werden die Symbole auf Verständlichkeit geprüft. Bei wiederholter Verwechslung wird das Symbol korrigiert oder durch eine klar erkennbare Alternative ersetzt und anschließend erneut geprüft.
- Erwartung: Verwechselte kritische Symbole werden nicht unverändert zur Freigabe weitergegeben; jede Korrektur besitzt einen dokumentierten Retest.
- Methode/Zielprofil: Kontextbezogene Prüfung mit freiwilligen Personen anhand synthetischer Situationen; Teilnehmerzahl, Kontexte und Bewertungsmaßstab sind vorab zu protokollieren.
- Evidenz: Prüfmaterial, Bewertungsbögen, Fehlerprotokoll, Revisionen und Ergebnisse des Retests.

### F04-AC-03 · SYM-01, SYM-02
- Vorbedingung: Synthetisches Testpaket ohne Lizenzbeleg und ein bereits verwendetes Symbol mit revidierter Grafik.
- Handlung: Paket zur Aufnahme prüfen; danach Revision laden und bestehende Tafel öffnen.
- Erwartung: Ungeklärtes Asset wird mit Grund von der Auslieferung ausgeschlossen. Die ID und Slot-Referenz des revidierten Symbols bleiben stabil. Die Revision gilt bis zum Retest nicht als freigegeben.
- Methode/Zielprofil: Manifest-Negativtest und Tafelvergleich am Pilotgerät.
- Evidenz: Manifestbefund, Versionsvergleich und Reteststatus.

## Offene Entscheidungen

- Konkrete Zieltreffer und Suchvarianten, Symbolgrößen, Prüfsetting und Regeln für den Retest in #6 bestätigen.
- Verantwortliche für Manifestprüfung und Überarbeitung sowie zulässige Paketgrößen festlegen.
