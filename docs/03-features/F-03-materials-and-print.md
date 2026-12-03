# F-03 · Vorlagen, Editor und Druck

**Status:** Entwurf v0.2, nicht freigegeben. **Tests:** NOT RUN. **Rolle:** Product/UK und QA. **Meilenstein:** M1. **IDs:** EDU-01, EDU-02, EDU-03, GEN-01.

**Ergänzungsentwurf:** [Visuelle Schrittfolgen, Vorlagen und Sprachen](F-03-visual-routines-and-locales.md) spezifiziert einen separaten Papierweg für bearbeitbare Alltagsroutinen.

## Zweck und Nicht-Umfang

Die F03-Datei beschreibt die Bedienoberfläche für Vorlagen, symbolbasierte Kommunikation sowie A4-Druck. Nicht-Umfang sind Diagnosefunktionen und ein vom Produkt getrenntes Redaktionssystem. Die Anforderungen aus ACC-01 gelten unverändert; die zentralen Editor- und Druckwege erhalten benannte Bedienelemente und sichtbaren Fokus. Die Kern-App und der Kernwortschatz gelten unabhängig von Alter, Diagnose und Setting. Schule wird als Vorlagenpaket, nicht als Voraussetzung angeboten.

## Verhalten und technische Grenzen

Es stehen die Vorlagen „Kommunikation im Alltag“, „Jetzt–Danach“, „Visueller Tagesablauf“ und „Auswahltafel“ zur Verfügung. Der Editor bietet Vorlagenwahl, Duplizieren, Symbolsuche, Feldersetzung, Text- und Positionsänderungen sowie Rückgängig-Funktionen. Alle Bedienschritte sind mit Tastatur möglich; Drag-and-drop ist nicht erforderlich. Der Abruf der Kommunikationstafel ist nie vom Fortschritt im Vorlagenablauf abhängig. Symbole, Texte und unbesetzte Plätze werden beim Druck aus derselben Tafelfassung übernommen.

Familien- und Erwachsenenabläufe werden getrennt geführt. Die allgemeine Kommunikationsvorlage enthält keine Schulbegriffe und kann für Erwachsene sowie für Familie und Zuhause verwendet werden. Der Austauschformat- und Backup-Umfang wird in F06 und F05 beschrieben.

## Performance

Zielprofil: Zwei Lehrkräfte erstellen aus einer geöffneten Vorlage ohne Hilfe eine A4-Druckfassung in höchstens zwei Minuten. Die Zeit beginnt bei bereits geöffneter Vorlage und endet mit der bereitgestellten A4-Druckfassung, ohne die Wartezeit des physischen Druckers. Die physische Ausgabe wird separat geprüft. Ein Messpunkt für Bearbeitungsreaktionen ist offen und vor der Abnahme festzulegen.

## Bedienung, Fehler und Wiederherstellung

Beim Wechsel zwischen Tagesablauf und Kommunikation bleibt der aktuelle Schritt erhalten. Bei fehlgeschlagener Druckvorbereitung bleibt die Tafel unverändert bearbeitbar. Nach einem abgebrochenen oder fehlgeschlagenen Export bleibt der vorige Arbeitsstand erhalten. Ein Beispiel für eine Meldung: „Druckfassung konnte nicht erstellt werden. Deine Tafel ist unverändert.“

## Datenschutz, Rechte und Austausch

Die App arbeitet ohne Konto, Werbung, Telemetrie oder Cloud-Synchronisation. Tafel und Einstellungen verbleiben lokal. Export und Import folgen F06. Rechte an Vorlagen, Symbolen und Texten werden nicht durch diese Datei geregelt; entsprechende Nachweise sind in F04 zu führen.

## Abnahme

Alle Testfälle sind NOT RUN. Freigabe erfolgt erst nach dokumentierter Evidenz und offener Klärung der offenen Entscheidungen.

### F03-AC-01 · EDU-01

- Vorbedingung: Eine Vorlage ist geöffnet; zwei Lehrkräfte sind ohne fachliche Anleitung verfügbar.
- Handlung: Jede Lehrkraft dupliziert die bereits geöffnete Vorlage, bearbeitet die synthetische Auswahltafel und erzeugt die A4-Druckfassung. Die vollständige Funktionsliste inklusive Symbolsuche, Positionsänderung und Rückgängig wird separat ausschließlich per Tastatur geprüft.
- Erwartung: Jede Aktion ist ohne Drag-and-drop erreichbar; Rückgängig macht die jeweils letzte wirksame Änderung rückgängig.
- Methode/Zielprofil: Beobachtete Einzeltests mit Stoppuhr; Zielprofil ist höchstens zwei Minuten je Person, gemessen ab vorgeöffneter Vorlage bis zur bereitstehenden A4-Druckfassung. Die separate Tastaturprüfung läuft ohne Zeitvorgabe.
- Evidenz: Testprotokoll, Zeitwerte, Aufgabenliste, Bildschirmaufnahmen und A4-Drucke.

### F03-AC-02 · EDU-02

- Vorbedingung: Der visuelle Tagesablauf ist geöffnet.
- Handlung: Eine Lehrkraft wechselt zur Vorlage „Kommunikation im Alltag“ und anschließend zurück.
- Erwartung: Der zuvor aktive Schritt bleibt beim Hin- und Zurückwechseln erhalten; die Vier-Vorlagen-Auswahl steht ohne versteckten Vorlauf zur Verfügung.
- Methode/Zielprofil: Funktionaler Test ohne Zeitvorgabe.
- Evidenz: Vorher-Nachher-Aufzeichnung, Testprotokoll und Fehlerbericht.

### F03-AC-03 · EDU-03

- Vorbedingung: Farbige und farbfreie Pilot-Tafeln mit Positionen, Symbolen und Texten stehen bereit; die verfügbare Druckansicht ist ohne Netz erreichbar.
- Handlung: Die Tafeln werden in Farbe und Graustufen als A4 gedruckt und mit der Bildschirmdarstellung beziehungsweise einem Tablet verglichen.
- Erwartung: Position, Symbol und Text bleiben stabil zugeordnet; Langtext, bewusst leere Plätze und Symbole behalten Zuordnung und Reihenfolge; bei normalem A4-Druck werden keine Elemente abgeschnitten.
- Methode/Zielprofil: Funktionaler Abnahme- und visueller Vergleichstest; Drucker und Einstellungen sind im Testprotokoll zu dokumentieren.
- Evidenz: Drucke in beiden Modi, Vergleichsfotos, Zuordnungsprotokoll und Abweichungsliste.

### F03-AC-04 · GEN-01

- Vorbedingung: Die allgemeine Vorlage ohne Schulbezug steht zur Verfügung.
- Handlung: Ein Erwachsener erstellt daraus eine Tafel für „unterwegs / Arztbesuch“ mit „Ich möchte etwas fragen“, „Bitte langsamer“ und „Ich entscheide selbst“. Ein zweiter Test erstellt daraus eine Tafel für Familie und Zuhause.
- Erwartung: Beide Abläufe sind ohne Alters-, Diagnose- oder Setting-Auswahl möglich; beide Tafeln sind ohne Schulbegriffe nutz- und druckbar. Altersneutralität zusätzlich mit einem strukturierten UI-Review bewerten.
- Methode/Zielprofil: Zwei getrennte Szenarien ohne Zeitvorgabe.
- Evidenz: Beide Tafelentwürfe, Druckausgaben, Sichtprüfungsprotokoll und verwendete Symbolherkunftsnachweise.

### F03-AC-05 · EDU-01, EDU-02, EDU-03
- Vorbedingung: Aktive Tafel und getrennte Kopie im Editor; in einem Ablauf ist Schritt 2 aktiv.
- Handlung: Kopie bearbeiten, Wechsel zur Kommunikation prüfen, Druckvorschau abbrechen und anschließend einen nicht verfügbaren Ausgabeweg simulieren.
- Erwartung: Die aktive Tafel bleibt unverändert zugänglich, der Ablauf kehrt zu Schritt 2 zurück, die Kopie geht nicht verloren und der Fehler wird ohne Fokusfalle gemeldet.
- Methode/Zielprofil: Tastatur und Screenreader im bestätigten Desktop-Profil; ein zweiter Durchlauf per Touch auf dem Pilotgerät.
- Evidenz: Synthetische Tafelstände und Fokus-/Fehlerprotokoll.

## Offene Entscheidungen

- Messpunkt und Schwellenwert für allgemeine Editor-Reaktionszeit sind festzulegen.
- Unterstützte A4-Drucker und zulässige Layoutabweichungen sind zu definieren.
- Umfang und Priorisierung der Rückgängig-Funktion über mehrere Ebenen sind zu bestätigen.
- Freigabe und Rechtsbeurteilung erfolgen nicht auf Grundlage dieser Datei.
