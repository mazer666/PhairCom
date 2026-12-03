# F-03 · Visuelle Schrittfolgen, Vorlagen und Sprachen

**Status:** M1-Ergänzungsentwurf; keine Produktimplementierung oder Abnahme.  
**Bezug:** [Editor/Druck](F-03-materials-and-print.md) (EDU-01 bis 03, ACC-01, GEN-01), [Symbole](F-04-symbol-system.md) (SYM-01/02), [lokale Daten](F-05-local-data.md) (LOC-01) und [Austausch](F-06-interoperability.md) (INT-01/02). #12 ist das Umsetzungspaket für Editor und Druck. Mehrsprachigkeit und nachinstallierbare Pakete sind ein eigener Umfangsvorschlag; neue normative IDs und Prioritäten vor der M1-Implementierung in den Produktanforderungen registrieren, nicht bestehende IDs umdeuten.

## Was die Person tun kann

- Eine Routine in der Vorlagenbibliothek finden, als eigene Kopie öffnen und Titel, Texte, Symbole, Reihenfolge und Schrittzahl frei ändern. Hinzufügen, Ausblenden, Löschen, Verschieben per Tasten oder Touch und Rückgängig funktionieren ohne Drag-and-drop. Alternativ mit einer leeren Vorlage beginnen.
- Eine eigene Kopie lokal speichern und bei Bedarf mehrfach verwenden. Mitgelieferte Beispiele bleiben unverändert. Eine Aktualisierung der Vorlagenbibliothek überschreibt keine Kopien; keine stillen Änderungen von Text, Symbolen oder Reihenfolge.
- Die fertige Schrittfolge als A4 drucken oder als PDF speichern. Der Ausdruck funktioniert ohne Gerät, QR-Code oder Internet. Die Kommunikationsansicht und erreichbare Hilfe bleiben unabhängig; ein Schritt muss nicht abgehakt werden, um kommunizieren zu dürfen.
- Oberflächensprache, Sprache der Anleitung und – soweit vorhanden – Ausgabestimme getrennt wählen. Ein Sprachwechsel verschiebt keine Kacheln, ändert keine Reihenfolge und überschreibt keine eigenen Texte.

## Bearbeitbare Startvorlagen

Dies sind Beispiele, keine verbindlichen Anweisungen. Eine kurze Aktion pro Zeile, optional mit eigenem Symbol. Erwachsene oder Kinder können Schritte gemeinsam mit einer Person ihres Vertrauens auswählen, streichen oder ergänzen. Keine Diagnoseabfrage, Leistungsüberwachung oder Wertung der Person. Texte und Grafiken altersneutral; eigene Symbole oder geprüfte offen lizenzierte Assets. Die Schritte bleiben auch ohne Symbol verständlich.

| Vorlage | Schritte als editierbarer Ausgangspunkt (de-AT) | Schritte als zweiter Sprachentwurf (en) |
| --- | --- | --- |
| Toilette benutzen | 1. Zur Toilette gehen. 2. Kleidung richten. 3. Die Toilette benutzen. 4. Sich sauber machen. 5. Kleidung wieder richten. 6. Spülen. 7. Hände waschen. | 1. Go to the toilet. 2. Adjust your clothes. 3. Use the toilet. 4. Clean yourself. 5. Adjust your clothes again. 6. Flush. 7. Wash your hands. |
| Hände waschen | 1. Hände nass machen. 2. Seife nehmen. 3. Hände einseifen. 4. Abspülen. 5. Abtrocknen. | 1. Wet your hands. 2. Get some soap. 3. Rub soap over your hands. 4. Rinse. 5. Dry your hands. |
| Zähne putzen | 1. Bürste und Zahnpasta nehmen. 2. Zahnpasta auftragen. 3. Zähne putzen. 4. Ausspucken. 5. Bürste wegräumen. | 1. Get your toothbrush and toothpaste. 2. Put toothpaste on your brush. 3. Brush your teeth. 4. Spit out. 5. Put your brush away. |
| Das Haus verlassen | 1. Sachen einpacken. 2. Schuhe anziehen. 3. Jacke anziehen, falls nötig. 4. Schlüssel mitnehmen, falls nötig. 5. Losgehen. | 1. Pack your things. 2. Put on your shoes. 3. Put on your jacket if needed. 4. Take your keys if needed. 5. Leave. |
| Jause vorbereiten | 1. Hände waschen. 2. Essen und Getränk auswählen. 3. Einen Teller oder eine Dose holen. 4. Die Jause vorbereiten. 5. Den Platz aufräumen. | 1. Wash your hands. 2. Choose a snack and a drink. 3. Get a plate or container. 4. Get your snack ready. 5. Tidy up. |
| Heimkommen | 1. Hereinkommen. 2. Schlüssel ablegen. 3. Schuhe und Jacke wegräumen. 4. Tasche abstellen. | 1. Come inside. 2. Put your keys down. 3. Put away your shoes and jacket. 4. Put your bag down. |

Für „Toilette benutzen“ kann man beispielsweise „Türe schließen“ oder „Hilfe holen“ ergänzen und je nach eigener Routine andere Schritte streichen. Der gedruckte Titel ist frei wählbar. Kein Personenname, Foto oder Fortschrittsstand im Standardausdruck.

## Papier ist eine eigene Oberfläche

- Standard: A4 Hochformat, nummerierte Schritte von oben nach unten, Symbol und kurzer Text zusammen, großzügige Ränder und keine Bedeutung nur durch Farbe. Schwarze Schrift auf weißem Grund bleibt unabhängig vom gewählten App-Design. Kästchen zum Abhaken sind optional; der Ausdruck ist keine Fortschrittsaufzeichnung der App.
- Vor der Ausgabe sieht man exakt die Reihenfolge, Drucksprache, Seitenumbrüche und das Seitenformat. Farb- und Graustufenvorschau; PDF lokal, Drucken über den Systemdialog. Optionale zweisprachige Ausgabe ist ein späteres Ziel, erst nach einem Lesbarkeitstest; nicht ungefragt beide Sprachen drucken.
- Lange Schrittfolgen werden auf Folgeseiten verteilt, mit Titel und Seitennummer; keine geteilten Schritte, verdoppelten Schritte oder still abgeschnittenen Zeilen. Wenn selbst ein einzelner Schritt nicht lesbar passt, den betroffenen Schritt benennen und Verkürzen/Umbruch anbieten. Nicht bis zur Unlesbarkeit verkleinern.
- Eine Druckfassung wird aus einer festen Version der bearbeiteten Kopie erzeugt, nicht aus einem Screenshot. Fortschritt, Verlauf und nicht ausgewählte private Inhalte werden nicht übernommen. Ein Abbruch ändert weder die Kopie noch die aktive Kommunikationstafel.

## Ausbaufähige Sprachen und Pakete

**Empfohlener Startumfang:** de-AT und en vollständig, sowohl in der Oberfläche als auch in allen sechs Beispielvorlagen. Das ist der Nachweis, dass eine zweite Sprache tatsächlich durch Editor, Suchbegriffe, Vorschau und Druck funktioniert; keine automatische Übersetzung privater Inhalte. Danach können weitere Sprachvarianten, Übersetzungen, Vorlagen und Symbolpakete ergänzt werden. Für Rechts-nach-links-Sprachen von Beginn an Textrichtung und Layout vorsehen; erst nach eigenen Anzeige- und Drucktests als unterstützt ausweisen.

- Stabile IDs für Vorlage, Schritt und Symbol halten Inhalte und Positionen zusammen. Pro Sprache separate Beschriftung, Drucktext, optionale Sprechtexte und Suchvarianten. App-Sprache und Inhaltssprache sind unabhängige Einstellungen; PDF verwendet die gewählte Inhaltssprache. Regionsvarianten wie de-AT und de-DE können eigenen Wortschatz tragen.
- Fehlende Übersetzung: zuerst eine passende Basisvariante der gewählten Sprache, sonst die ausdrücklich angezeigte Originalsprache. Vorschau kennzeichnet die betroffenen Schritte vor dem Druck. Keine stillen Mischsprachen im Druck und keine unbeabsichtigte Ausgabe mit einer anderssprachigen oder Online-Stimme. Visuelle Nutzung bleibt verfügbar.
- Oberflächentexte sind im Repository als getrennte, prüfbare Übersetzungskataloge pflegbar. Inhalts- und Symbolpakete sind deklarative Daten, keine Plugins mit ausführbarem Code. Vorgeschlagener Mindestvertrag: Schema- und Paketversion, stabile Paket-ID, Typ, Sprachen, Inhaltsreferenzen, Herkunft, Lizenz und Kompatibilitätsangabe. Kein Netzwerkzwang, Konto, Remote-Skript oder Nachladen benötigter Ressourcen.
- Zusätzliche Pakete lokal installieren, vorab Inhalt und Herkunft anzeigen, Versionen und IDs prüfen, bei Konflikten keine stillen Überschreibungen. Ungültige, zu große, inkompatible oder nicht auflösbare Pakete ohne Teiländerung ablehnen. Nach Entfernen eines Pakets bleiben bereits gespeicherte Kopien, die benötigte Daten rechtmäßig lokal mitführen, druckbar. Austausch von persönlichen Kopien folgt F05/F06; OBF/OBZ ist kein zugesichertes Format für Schrittfolgen.

## Abnahmeentwurf (alles NOT RUN)

| Schlüssel | Prüfung und Bestehenskriterium |
| --- | --- |
| ROUTE-DRAFT-01 | „Toilette benutzen“ kopieren, Schritt hinzufügen, zwei verschieben, Symbol und Titel ändern, Änderung rückgängig machen, offline neu öffnen. Kopie behält alle bestätigten Änderungen; Original bleibt unverändert. Touch und Tastatur separat prüfen. |
| ROUTE-DRAFT-02 | Toilettenroutine und absichtlich lange Routine in A4-Farbe und Graustufen ausgeben. PDF mit Vorschau vergleichen und mindestens einen echten A4-Ausdruck prüfen. Nummerierung, Reihenfolge, Texte und Symbole stimmen; kein abgeschnittener oder zweigeteilter Schritt. |
| ROUTE-DRAFT-03 | Oberfläche und Inhalt de-AT/en unabhängig wechseln. Alle mitgelieferten Schritte sind in beiden Sprachen vorhanden; Reihenfolge und eigene Inhalte bleiben stabil. Kontrolliert fehlende Übersetzung wird in der Vorschau sichtbar. |
| ROUTE-DRAFT-04 | Dritte Beispielsprache und zusätzliches Symbolpaket ohne Netz als Datenpaket ergänzen; konfliktbehaftetes oder beschädigtes Paket ablehnen. Vorhandene Kopien bleiben byte-unverändert, alte Druckfassung bleibt nutzbar. Oberflächenkatalog separat per Übersetzungsworkflow prüfen. |
| ROUTE-DRAFT-05 | Bei geöffneter Routine jederzeit zur Kommunikation wechseln und zur gleichen Stelle zurück. Prüfung mit Tastatur und Screenreader im bestätigten Desktop-Profil sowie Touch im Mobilprofil. |
| ROUTE-DRAFT-06 | In einem kurzen freiwilligen Gebrauchstest eine unbekannte Papierfassung ohne App verwenden. Die Testperson findet die Reihenfolge, kann sie mit eigenen Worten/Symbolen nachvollziehen und markiert unklare Bilder oder Formulierungen. Geprüft wird die Verständlichkeit der Vorlage, nicht die Leistung der Person. |

Vor Freigabe prüfen, ob Anzahl und Auswahl der Startbeispiele passen; Sprache und Symbole von Personen mit verschiedenen Kommunikationsbedürfnissen und Altersgruppen gegenlesen lassen. Nur synthetische Beispiele in öffentlichen Tests, Screenshots und Issues.
