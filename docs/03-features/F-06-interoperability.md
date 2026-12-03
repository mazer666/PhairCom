# F-06 · Offene Austauschformate

**Status:** Entwurf v0.2, nicht freigegeben. **Tests:** NOT RUN. **Rolle:** Architektur und Interop-QA. **Meilensteine:** M1 und M2. **IDs:** INT-01, INT-02.

## Zweck und Nicht-Umfang

F06 unterscheidet das versionierte lokale Eigenformat in M1 vom späteren OBF- und OBZ-Austausch in M2. Nicht-Umfang sind vorgetäuschte OBF-Kompatibilität in M1, entfernte Assets, eine unabhängige Implementierung des Formats oder die endgültige rechtliche Beurteilung fremder Formate. Das Austauschformat erhält keine vorläufige Produktfreigabe.

## Verhalten und technische Grenzen

M1 verwendet ein dokumentiertes, versioniertes lokales Austauschformat. Layout, Verweise und Herkunft bleiben im Rundlauf erhalten. Remote-Assets sind im Pilotimport nicht zulässig. Beschädigte, unbekannte oder nicht unterstützte Pakete müssen mit einer klaren Fehlermeldung abgelehnt werden, ohne bestehende Tafeln zu verändern.

M2 umfasst OBF und OBZ. Beide Formate werden mit mindestens einer unabhängigen Anwendung in beide Richtungen geprüft. Slots, Symbolreferenzen und darstellbare Navigation werden verglichen. Nicht verlustfrei darstellbare Felder werden ausdrücklich ausgewiesen. Vor Import oder Export steht eine sichere Abbruchoption bereit, wenn Datenverlust oder nicht unterstützte Felder drohen.

## Performance

Offen sind Messpunkte für Export, Validierung, Import und Rundlaufvergleich. Die Testmenge muss Paketgröße, Symbolanzahl und Gerät festhalten. Schwellenwerte werden erst nach einer belastbaren Messung beschlossen.

## Bedienung, Fehler und Wiederherstellung

Fehlerhafte Pakete verändern weder bestehende Tafeln noch Einstellungen. Die Fehlermeldung benennt Ursache und betroffenen Bereich, ohne interne Dateipfade offenzulegen. Beispiel: „Paketversion wird nicht unterstützt. Vorhandene Tafeln wurden nicht verändert.“ Warnungen vor nicht abbildbaren Feldern müssen verständlich sein und eine bewusste Entscheidung ermöglichen. Schlägt ein Schritt fehl, bleibt der letzte bestätigte Zustand erhalten.

## Datenschutz, Rechte und Austausch

Im Pilotimport werden Pakete mit Remote-Assets abgelehnt; es werden keine Assets nachgeladen. Eingelesene Felder und lokale Assets werden erst nach erfolgreicher Validierung übernommen. Das Eigenformat ist versioniert und dokumentiert. Für OBF und OBZ sind Lizenz- und Rechtsfragen sowie die vereinbarten Nutzungsbedingungen der unabhängigen Anwendung separat zu klären. Testpakete enthalten keine unnötigen personenbezogenen Inhalte.

## Abnahme

Alle Testfälle sind NOT RUN. M1 und M2 werden getrennt bewertet. OBF und OBZ werden jeweils in beide Richtungen mit einer unabhängigen Anwendung geprüft; ein erfolgreicher Nur-ein-Richtungs-Test genügt nicht.

### F06-AC-01 · INT-01

- Vorbedingung: Das versionierte M1-Eigenformat und eine Testtafel mit Layout, Verweisen und Herkunft stehen bereit; vorhandene Tafeln enthalten einen vergleichbaren Ausgangsstand.
- Handlung: Die Testtafel wird exportiert und importiert. Anschließend werden ein beschädigtes, ein unbekanntes und ein Paket mit einem Remote-Asset vorgelegt.
- Erwartung: Der gültige Rundlauf erhält Layout, Verweise und Herkunft. Fehlerhafte, unbekannte oder verbotene Pakete werden klar abgelehnt; bestehende Tafeln bleiben unverändert.
- Methode/Zielprofil: Funktionaler Roundtrip- und Negativtest ohne erfundenen Zeitgrenzwert; Format und Version werden protokolliert.
- Evidenz: Export, Import, strukturierter Vergleich, Fehlermeldungen, Zustandsvergleich vor und nach Fehlversuchen und Prüfbericht zu Remote-Assets.

### F06-AC-02 · INT-02

- Vorbedingung: Je ein gültiges OBF- und OBZ-Testpaket sowie mindestens eine unabhängige Anwendung stehen bereit.
- Handlung: OBF wird in beide Richtungen zwischen F06 und der unabhängigen Anwendung ausgetauscht; danach wird OBZ in beide Richtungen ausgetauscht. Slots, Symbolreferenzen und darstellbare Navigation werden verglichen.
- Erwartung: OBF und OBZ bestehen jeweils den bidirektionalen Test; unterstützte Inhalte bleiben nachvollziehbar erhalten.
- Methode/Zielprofil: Bidirektionaler Kompatibilitätstest mit unabhängiger Gegenstelle; Ergebnisse gelten nur für protokollierte Format- und Programmversionen.
- Evidenz: Paketübersicht, Import- und Exportprotokolle, Slot-, Referenz- und Navigationsvergleich sowie Fehlerlisten beider Richtungen.

### F06-AC-03 · INT-02

- Vorbedingung: Ein Testpaket enthält mindestens ein nachweislich nicht verlustfrei darstellbares Feld; eine bestehende Tafel ist gespeichert.
- Handlung: Import und Export werden in getrennten Fällen gestartet. Beide Warnungen und Abbruchmöglichkeiten werden geprüft; anschließend wird ein fehlerhaftes Paket eingelesen.
- Erwartung: Das nicht unterstützte Feld wird ausdrücklich benannt. Der Abbruch kann vor Verlust erfolgen. Das fehlerhafte Paket erzeugt einen klaren Fehler und verändert bestehende Tafeln oder Einstellungen nicht.
- Methode/Zielprofil: Negativtest mit Vorher-Nachher-Vergleich; Schwellenwerte sind offen.
- Evidenz: Warntext, Abbruchprotokoll, Zustandsvergleich, Fehlermeldung und Testpaketbeschreibung.

## Offene Entscheidungen

- Schema und Versionsregeln des M1-Eigenformats sind verbindlich festzulegen.
- Die unabhängige M2-Anwendung und ihre Vergleichsversion sind auszuwählen.
- Umgang mit nicht unterstützten Feldern, Warntexten und der sicheren Abbruchoption ist zu definieren.
- Lizenz-, Rechts- und Datenschutzbewertungen für OBF, OBZ und Testpakete bleiben offen.
