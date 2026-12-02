# PhairCom · Requirements Specification v0.1

Status: aktive Requirements-Baseline im Entwurf, 2. Dezember 2026. Anforderungen mit **MUSS** sind Abnahmebedingungen. Zahlen sind Produktziele, keine bereits erzielten Testergebnisse.

## 1. Zweck und Produktentscheidungen

PhairCom unterstützt Menschen jeden Alters dabei, mit Symbolen eigene Aussagen zu machen. Begleitpersonen können Abläufe und Wahlmöglichkeiten sichtbar machen, ohne die selbstbestimmte Kommunikation einzuschränken. Zielkontexte sind Schule, Familie, betreute Settings und das eigenständige Alltagsleben. Kein Alters-, Diagnose- oder Schulprofil erforderlich. Es setzt weder Sprechen noch Lesen voraus. Es ersetzt keine bereits etablierte Kommunikationshilfe. Eine Ablaufleiste zeigt, was im Unterricht passiert; die Kommunikationstafel bleibt daneben als Stimme des Kindes zugänglich. Das eine darf das andere nicht verdecken.

Leitfall: Die Lehrkraft bereitet am Computer eine Tafel vor, verwendet sie am Tablet und druckt dieselbe Tafel als Reserve aus. Ein Kind kann während eines Übergangs «Stopp» oder «Pause» sagen; danach kann es zur vorherigen Ansicht zurückkehren, ohne vertraute Felder neu suchen zu müssen.

**Best-in-class-Ziel:** Kommunikations- und Ablaufhilfen aus derselben bearbeitbaren Vorlage, verlässlich ohne Internet, ohne Konto und ohne Bindung an einen Anbieter.

## 2. MVP und Abnahme

| ID | MUSS | Abnahme vor dem Pilot |
|---|---|---|
| COM-01 | MUSS: Ruhiger Kommunikationsmodus mit Symbol und optionaler Beschriftung. Basisäußerungen (z. B. Nein, Stopp, Hilfe, Pause) bleiben auf Pilot-Tafeln erreichbar. | Drei vorbereitete Tafeln öffnen, jeweils alle vier Aussagen finden und ohne Rückkehr in den Editor auslösen. Keine Überlagerung durch einen Plan oder Dialog. |
| COM-02 | MUSS: Feste Zellpositionen pro Tafel. Kein automatisches Nachrücken, keine Neusortierung nach Häufigkeit. Layoutwechsel erfolgen bewusst durch die Lehrkraft. | Eine Zelle ausblenden, neu starten, Display drehen und zwischen Tafeln wechseln. Bestehende Felder behalten Rasterposition und Zuordnung. |
| COM-03 | MUSS: Einzeläußerung und optional eine Satzleiste mit Sprechen, Rückgängig und Löschen. Keine dauerhafte Kommunikationshistorie. | «Ich möchte» + «Pause» bilden, letzten Eintrag rückgängig machen, erneut ergänzen und ausgeben. Nach Neustart ist die Satzleiste leer. |
| COM-04 | MUSS: Verständliche deutschsprachige Ausgabe auf den für den Pilot bestätigten Geräten, ohne Internet. Gerätefähigkeit vor dem Pilot prüfen; bei fehlender Stimme bleibt die Zeichenansicht nutzbar und Lehrkräfte erhalten einen klaren Hinweis. | Bluetooth und Netz aus, nach Kaltstart 20 deutsche Pilotäußerungen auslösen. Sprachstart p95 höchstens 800 ms auf dem Pilotgerät; keine Cloud-Abhängigkeit. Ein Gerät ohne funktionierende lokale Audio-Lösung erfüllt das Audio-Pilotkriterium nicht. |
| COM-05 | MUSS: Erweiterbares Vokabular für Ablehnen, Fragen, Kommentieren, Wünsche und Korrigieren bereitstellen, ohne vertraute Kernpositionen beim Ergänzen zu verändern. | Mit synthetischen Tafeln mindestens je eine Äußerung für die fünf Absichten ausführen; eine Untertafel und Wörter ergänzen. Vorher und nachher identische Slot-IDs und Positionen der Kernfelder verifizieren. |
| EDU-01 | MUSS: Editor unter eigener Bedienoberfläche: Vorlage wählen, duplizieren, Symbole suchen, Felder ersetzen, Texte und Position ändern und rückgängig machen. Tastaturbedienung ohne Drag-and-drop. | Zwei Lehrkräfte ändern je eine Wahltafel ohne Hilfe und erzeugen in höchstens zwei Minuten eine A4-Druckfassung; Zeit ab geöffneter Vorlage. |
| EDU-02 | MUSS: Vier Vorlagen: Kommunikation im Alltag, «Jetzt–Danach», visueller Tagesablauf und Auswahltafel. Keine Pflicht, erst einen Ablauf abzuarbeiten, um sich äußern zu dürfen. | Eine Lehrkraft wechselt vom Tagesablauf zur Kommunikation und zurück; der aktuelle Schritt bleibt erhalten. |
| EDU-03 | MUSS: A4-Druckexport in Farbe und Graustufen mit stabiler Zuordnung von Position, Symbol und Text. | Pilot-Tafeln drucken, mit Tablet vergleichen, bei normalem A4-Druck keine abgeschnittenen Elemente; verfügbare Druckansicht ohne Netz. |
| SYM-01 | MUSS: Erstes de-AT-Set mit 48 Begriffen als Lieferziel: ca. 24 kontextübergreifende und 24 situative Begriffe, zunächst für den Schulpilot. Begriffe mit stabiler ID, sichtbarer Beschriftung, Sprechtext, Suchvarianten und nachvollziehbarer Herkunft. | Jedes ausgelieferte Symbol hat ID, Autor, Quelle, Lizenz, Version und Reviewstatus. «Jause», «Toilette/Klo» und «Pause» führen zu den vereinbarten Treffern. Symbole in Graustufen prüfen. |
| SYM-02 | MUSS: Kritische und leicht verwechselbare Symbole vor Freigabe mit kontextbezogenen Verständlichkeitsprüfungen absichern. | Testfälle für Hilfe/Stopp sowie Pause/Fertig bei zwei Größen und in Graustufen durchführen. Wiederholt verwechselte kritische Symbole korrigieren oder mit klarer Alternative versehen und erneut prüfen. |
| ACC-01 | MUSS: Touch, Tastatur und Screenreader. Große Ziele ab 44 × 44 CSS-Pixeln auf der Haupttafel, sichtbarer Fokus, keine Farbcodierung als alleinige Bedeutung, keine erzwungenen Animationen. WCAG 2.2 AA ist das Ziel, kein vorweggenommenes Prüfsiegel. | Hauptwege auf Pilotgerät plus Desktop mit Tastatur und Screenreader ausführen. Kein Fokusverlust und keine unbeschrifteten Bedienelemente. Automatisierte Prüfung plus manueller Test. |
| LOC-01 | MUSS: Kein Konto, keine Werbung, keine Telemetrie, keine Cloud-Synchronisation. Tafeln und Einstellungen lokal. Explizites Backup und Wiederherstellung, auch bei Offline-Betrieb. | Flugmodus, App und Gerät neu starten, Tafel öffnen und bearbeiten, Export auf zweiter Installation importieren. Voice- und Exportpfad auf ausgehenden Netzwerkverkehr prüfen. |
| INT-01 | MUSS: Dokumentiertes, versioniertes lokales Austauschformat; Layout, Verweise und Herkunft bleiben im Rundlauf erhalten. Open Board Format (.obf/.obz) als eigener Meilenstein, nicht als vorgetäuschte Kompatibilität. | Testtafel exportieren/importieren, vergleichen; beschädigte oder unbekannte Pakete mit klarer Fehlermeldung ablehnen, ohne bestehende Tafeln zu ändern. Keine Remote-Assets im Pilotimport. |
| INT-02 | MUSS: In M2 OBF und OBZ mit mindestens einer unabhängigen Anwendung austauschen und nicht verlustfrei darstellbare Felder ausdrücklich ausweisen. | Je ein OBF- und OBZ-Testpaket in beide Richtungen prüfen. Slots, Symbolreferenzen und darstellbare Navigation vergleichen; bei nicht unterstützten Feldern Warnung und sichere Abbruchoption vor Import oder Export verifizieren. |
| GEN-01 | MUSS: Kern-App und Kernwortschatz sind unabhängig von Alter, Diagnose und Setting. Schule ist ein Vorlagenpaket. Starttafel und Beschriftung können ohne Schulbegriffe verwendet werden; die Oberfläche wirkt nicht kindlich. | Aus der allgemeinen Vorlage eine Tafel für eine erwachsene Person für «unterwegs / Arztbesuch» erstellen, Aussagen wie «Ich möchte etwas fragen», «Bitte langsamer» und «Ich entscheide selbst» verwenden und die Tafel ohne Schulbezug drucken. Zweiter Test: dieselbe allgemeine Vorlage für Familie/zu Hause verwenden. |
| GEN-02 | MUSS: Selbstständige Nutzer:innen können eigene Tafeln und Einstellungen bearbeiten; Begleitpersonen können bei Bedarf den Editor gegen versehentliche Änderungen abschirmen. | Dieselbe Installation einmal mit selbstverwaltetem Editor und einmal mit geschütztem Einsatzmodus testen. Der Schutz darf Kommunikation und Wechsel zur Starttafel nicht behindern. |
| PLT-01 | MUSS: PhairCom als eigenständig startbare App für macOS, Windows, Linux, Android und iOS/iPadOS bereitstellen, ohne dass für den Start eine Browser-Website geöffnet werden muss. | Auf jeder freigegebenen Plattform mit vorgesehenem Verfahren installieren, starten, Tafel offline öffnen und die angebotenen Systemintegrationen, Datenmigration und unterstützten Bedienhilfen nachweisen. |
| PLT-02 | MUSS: PhairCom zusätzlich als eigenständige Web-Version ohne Installations- oder Kontozwang anbieten. | Im unterstützten Browser über eine URL öffnen; Tafel nutzen und exportieren. Nach dokumentiertem Offline-Setup ohne Netz erneut öffnen, soweit für das freizugebende Browserprofil vorgesehen. Grenzen, lokales Backup und fehlende Stimme sind sichtbar; kein stiller Cloud-Fallback. |

## 3. Symbole und Offenheit

Eigene Ausdrucksweise. Keine nachgezeichneten Fremdsymbole, kein übernommener Katalog und keine unberechtigt genutzten Grafiken in Design-, Trainings- oder Testmaterialien.

Beginnen mit abstrahierten, kontrastreichen Vektorgrafiken. Verben als Handlung, Nomen als unterscheidbare Gegenstände. Abstrakte oder leicht verwechselbare Begriffe in der Situation testen; bei Bedarf alternative Symbole oder Text anbieten. Eigene Symbole sind langfristiges Ziel. Ein klar getrenntes, passendes Drittanbieter-Paket kann den Start beschleunigen, wenn Lizenz, Weitergabe und Namensnennung je Asset geklärt sind. Beispiel für die Prüfung: [Mulberry Symbols](https://github.com/mulberrysymbols/mulberry-symbols/blob/master/docs/README.md).

**Vorschlag für Erstlizenzen:** AGPL-3.0-or-later für Code analog zu Vocument; CC BY 4.0 für eigene Grafiken. Drittmaterial behält seine eigenen Bedingungen. Getrennte Manifest- und Lizenzdateien, Herkunftsprüfung im Build. Keine Lizenz mischen oder umetikettieren.

## 4. Architektur und Projektgrenzen

Ziel sind installierbare Apps für fünf Betriebssysteme plus eine separat geprüfte Web-Version. Gemeinsame Fachlogik, Formate, Symbole und Designregeln; plattformspezifische Adapter wo nötig. Die Wahl der Anwendungsform und Toolchain erfolgt nach dem Machbarkeitsvergleich in [F-07](../03-features/F-07-platform-delivery.md).

Domänenmodell: `Symbol` (ID und Metadaten), `SymbolPack` (Version, Herkunft), `Board` (Raster und Slots), `Tile` (Symbolreferenz, Beschriftung, Sprechtext, optional Zieltafel), `Routine` (geordnete Schritte), `Preferences` (lokal). Vorlagen, Editor, Laufzeitansicht, Sprache, Druck und Austausch bleiben getrennt. Layoutänderungen verändern nicht nachträglich eine bereits im Unterricht verwendete Tafel. Migrationen und Wiederherstellung mit Testdaten absichern.

**Außerhalb des MVP:** Schülerakten, Leistungs- oder Verhaltensauswertung, KI-Symbolgenerierung in der App, Zusammenarbeit über Cloud, Verteilung von Schülerprofilen, echter Fotoimport sowie eigener Blicksteuerungs- und Switch-Scanner. Zugang über vorhandene Bedienhilfen beim Spike prüfen. Individuell notwendige Zugangswege sind ein Pilotkriterium, auch wenn sie nicht im MVP implementiert werden.

## 5. Milestones

1. **M0 · Technik- und Unterrichts-Spike:** 4×4-Tafel mit synthetischen Testdaten, stabile Positionen, Offline-Audio und A4 auf den Zielgeräten. Ergebnis: verifizierte Geräte- und Funktionsmatrix, erste Bedienprobe, dokumentierter Architekturentscheid und Nachweis einer alltagstauglichen Tafel ohne Schulbezug.
2. **M1 · Unterrichts-MVP:** Editor, vier Vorlagen, lokale Daten, Druck, Starterset und Prüfnachweise zu COM/EDU/SYM/ACC/LOC/INT. Freigabe erst nach Review des [Pilotablaufs](SCHOOL-PILOT.md).
3. **M2 · Offener Austausch:** .obf/.obz mit unabhängiger Testanwendung abgleichen, Rundlauf samt Warnung bei nicht abbildbaren Feldern. Benchmark für Materialvorbereitung und Offline-Betrieb gegen eine vorhandene UK-App und den bisherigen Schulworkflow.
4. **M3 · Ausbau nach Bedarf:** App- und Browser-Rollout abschließen, zusätzliche regionale Sprachen/Symbolpakete und weitere Zugangswege. Kein Feature nur für die Vergleichstabelle.

**Engineering-Standard:** Kleine, nachvollziehbare Module. Pro Anforderung ein Test oder manuelles Prüfprotokoll. CI prüft Schema, Lizenzen und die wichtigsten Bedienpfade. README, Architekturentscheide und Hinweise «Wo ändere ich was?» sind Teil des Releases.

## Quellen und Vergleich

- [ASHA: Unterstützte Kommunikation, Kernvokabular und Modellieren durch Bezugspersonen](https://www.asha.org/Practice-Portal/Professional-Issues/Augmentative-and-Alternative-Communication/).
- [Cboard](https://github.com/cboard-org/cboard) als offene Referenz für browserbasierte Tafeln und Sprachausgabe; [Open Board Format](https://www.openboardformat.org/) für Interoperabilität.
- [W3C: WCAG 2.2](https://www.w3.org/TR/WCAG22/) und [Zielgröße 44 × 44](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced) als Qualitätsreferenz.
- [DSGVO, Art. 5](https://eur-lex.europa.eu/eli/reg/2016/679) als Hintergrund zur Datenminimierung. Offline-Design ersetzt keine Prüfung des konkreten schulischen Einsatzes.
