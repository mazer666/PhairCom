# PhairCom · Datenflüsse, Herkunft und Freigabeprüfung

**Status:** Entwurf  
**Issue:** #4  
**Zweck:** Datenschutz-, Datenfluss- und Lizenzrisiken vor der Implementierung prüfbar machen. Abgleich mit LOC-01, INT-01, SYM-01, COM-04 und PLT-02.

## 1. Datenflüsse, Speicherklassen und Vertrauensgrenzen

„Cache“, „Nutzerdaten“ und „Backup“ werden technisch und organisatorisch getrennt. Browser- und App-Installationen besitzen getrennte Kontexte. Es gibt keinen automatischen Export, keine Telemetrie, keine Cloud-Synchronisation und keinen Cloud-Fallback für Sprache.

| Datenfluss | Eingabe | Lokale Verarbeitung | Speicherklasse | Erstellung und Ende | Export | Bewusste Vertrauensgrenze |
|---|---|---|---|---|---|---|
| Tafel | Lokal erzeugte oder ausdrücklich importierte Inhalte | Prüfung von Format, Typen, Größe, Struktur und Beziehungen; atomare Übernahme | Nutzerdaten | Beginn bei lokaler Erstellung oder bestätigtem Import; Ende bei beabsichtigter Löschung | Nur ausdrücklicher Export in ein lokales Dateiformat | Ungültige, unbekannte oder nicht freigegebene Pakete werden vollständig abgelehnt. Bestehende Daten bleiben unverändert. |
| Vorbereiteter Sprechtext | Lokal definierter oder ausdrücklich importierter Text pro Kachel | Lokale Aussprache und Zuordnung | Nutzerdaten der Tafel | Ende beim Entfernen der Kachel oder der Tafel | Nur mit ausdrücklich exportierter Tafel | Keine Übertragung an Sprachdienste. |
| Laufende Äußerung | In der Sitzung ausgewählte Kacheln oder eingegebener Text | Temporäre Satzleiste und lokale Ausgabe | Flüchtiger Sitzungszustand, keine Kommunikationshistorie | Bei bewusstem Löschen oder Neustart nicht wiederherstellen | Kein automatischer Export | Nicht in Backup, Supportbericht oder Nutzungsprotokoll übernehmen. |
| Stimme | Bereitgestellte lokale Sprachressource | Lokale Sprachausgabe ohne Netzabhängigkeit | Lokale Laufzeitressource; keine Nutzerdaten | Ende mit Entfernung der App beziehungsweise der Ressource; erneute Installation nur, wenn die Plattform dies erlaubt | Keine automatische Weitergabe | Unbekannte Herkunft oder ungeklärte Rechte blockieren die Auslieferung. Fehlende Stimme führt zu einem klaren Hinweis; die Zeichenansicht bleibt nutzbar. |
| Druck | Auswahl von Tafelbestandteilen | Lokale Zusammenstellung der gedruckten Ansicht | Temporäre Nutzerdaten, sofern für den Druck benötigt | Ende nach Druck oder Abbruch | Datei oder Druckauftrag nur auf ausdrückliche Auswahl | Schnittstelle zum OS-Druckdienst; der gewählte Drucker kann außerhalb der App übertragen oder zwischenspeichern. Keine automatische Übermittlung durch PhairCom. |
| Backup | Ausdrücklich exportierte Tafel beziehungsweise Kopie | Erzeugung einer versionierten, lokalen Exportdatei | Backup | Ende bei Löschung der Datei oder der Sicherung | Nutzer wählt Ziel und Umfang bewusst | Backup enthält nur die gewählten Daten. Es wird nicht automatisch geteilt, hochgeladen oder mit anderen Apps synchronisiert. |
| Support | Reproduzierbare, freiwillig bereitgestellte Testdaten | Lokale Sichtprüfung und dokumentierte Fehlerbeschreibung | Keine dauerhafte Diagnose- oder Kommunikationshistorie | Ende mit Abschluss der Prüfung | Weitergabe nur nach bewusster Auswahl und ohne personenbezogene Inhalte | Supportfälle verwenden ausschließlich synthetische Daten. |

### Getrennte Speicherklassen

- **Cache:** Wiederbeschaffbare Anwendungsressourcen und technische Zwischenwerte, ohne Tafeln oder Äußerungen. Nicht exportieren. Offline-Ressourcen dürfen zwischen Starts erhalten bleiben; veraltete Versionen nach sicherem Wechsel bereinigen.
- **Nutzerdaten:** Tafeln, definierte Kachel-Sprechtexte, Einstellungen und ausdrücklich gespeicherte Arbeitsstände. Laufende Äußerungen sind davon getrennt. Nur im ausdrückten Export verlassen sie ihren Speicherbereich.
- **Backup:** Vom Nutzer erzeugte Exportkopien. Ein Backup ist keine automatische Spiegelung des Gerätezustands.
- **Browser:** Lokale Browserdaten sind an das jeweilige Browserprofil gebunden. Nach externer Löschung wird keine Erhaltung garantiert.
- **Apps:** Native App-Daten, installierte Ressourcen und plattformabhängige App-Sicherungen werden getrennt vom Browserprofil und vom projektinternen Austauschformat behandelt.

## 2. Minimaler Lizenz- und Herkunftsmanifest

Für jedes aufzunehmende Element sind mindestens folgende Felder erforderlich:

`Kategorie | Kennung | Name | Version | Herkunft | Lizenz | Weitergaberechte | Nachweis | Verantwortlichkeit | Prüfergebnis | Reviewstatus`

Ungeklärte Lizenzen oder Rechte blockieren die Veröffentlichung. Die folgenden Beispiele sind vollständig synthetisch und stellen keine geprüften Tatsachen dar:

| Kategorie | Synthetisches Beispiel | Herkunft | Version | Lizenz und Rechte | Nachweis | Verantwortlichkeit | Status |
|---|---|---|---|---|---|---|---|
| Bild | Bildmotiv für eine Testtafel | Intern erzeugtes, noch nicht freigegebenes Platzhalterbild | Entwurf 1 | Noch nicht festgelegt; Weitergabe ungeklärt | Interner Entwurfsnachweis, noch einzutragen | Noch zu benennen | Gesperrt |
| Schrift | Synthetische Testschrift | Intern erzeugtes Testartefakt | Entwurf 1 | Keine produktive Nutzung; Lizenz und Rechte noch zu klären | Interner Entwurfsnachweis | Noch zu benennen | Gesperrt |
| Stimme | Lokale synthetische Teststimme | Internes Testartefakt | Entwurf 1 | Nutzungs- und Weitergaberechte noch zu klären | Interner Entwurfsnachweis | Noch zu benennen | Gesperrt |
| Datensatz | Satz mit synthetischen deutschen Begriffen | Intern erstellter Testdatensatz | Entwurf 1 | Noch nicht bewertet | Interne Prüfliste | Noch zu benennen | Gesperrt |
| Code-Abhängigkeit | Keine vorgesehene Laufzeitabhängigkeit | Entfällt | Entfällt | Keine Aufnahme im aktuellen Lieferumfang | Manifest enthält bewusst keinen Eintrag | Produktverantwortung | Nicht aufgenommen |

Interne Formatmigration und die spätere Unterstützung von OBF/OBZ werden getrennt geprüft. Ein erfolgreicher interner Export oder Import belegt keine OBF-/OBZ-Kompatibilität.

## 3. Negativ- und Recovery-Tests

Alle Tests sind Prüfpläne; ihre Durchführung wird hier nicht behauptet.

| Test-ID | Soll | Messbares Ergebnis | Beleg | Zuordnung |
|---|---|---|---|---|
| NT-01 | Keine ungewollte Netzwerkausgabe | Zwei Läufe: (a) Flugmodus nach abgeschlossener Einrichtung; (b) Netzwerk verfügbar und überwacht. Bei beiden bleibt die Tafel nutzbar; bei (b) keine an die App zurechenbare ausgehende Anfrage für Bearbeitung, Sprachausgabe und lokalen Export. Netzwerksystemdruck als getrennten Pfad testen. | Netzwerkprotokoll und Testprotokoll | LOC-01, COM-04 |
| NT-02 | Export nur nach bewusster Auswahl | Ohne Exportbestätigung entsteht keine Datei. Nach Bestätigung entsteht genau eine Datei mit ausschließlich sichtbar ausgewählten Inhalten | Dateivorher-/Nachher-Zählung und Oberflächenprotokoll | LOC-01; Lücke: genaue Bestätigungs-ID offen |
| NT-03 | Ungeeigneter Import wird schadlos abgelehnt | Beschädigtes, übergroßes oder strukturell unbekanntes Paket wird vollständig abgelehnt; Zählerstand und bestehende Tafel bleiben unverändert | Vorher-/Nachher-Vergleich, Fehlermeldung | INT-01 |
| NT-04 | Unbekannte Herkunft stoppt Auslieferung | Ein Stimme-, Bild-, Schrift- oder Datenelement ohne gültigen Manifestnachweis oder mit ungeklärten Rechten erscheint nicht als freigegebene Ressource | Manifest- und Freigabeprotokoll | SYM-01, COM-04; Lücke: Freigabe-ID offen |
| NT-05 | Letzter gültiger Stand wird nicht still überschrieben | Ein fehlgeschlagener Import verändert weder Tafel noch Wiederherstellungsquelle. Vor einer beabsichtigten Ersetzung erfolgt eine verständliche Bestätigung | Versionsvergleich und Fehlerprotokoll | INT-01, LOC-01 |
| NT-06 | Wiederherstellung nach externer Profilbereinigung | Eine Tafel ausdrücklich exportieren, Browserprofil extern leeren und anschließend aus der Datei in einem frischen Profil wiederherstellen. Ohne Datei kein automatisches Wiedererscheinen versprechen; andere OS-Sicherungen sind getrennt zu qualifizieren. | Recovery-Protokoll mit Dateiinventar | LOC-01, PLT-02 |
| NT-07 | Ausdrücklich gewählte Wiederholung bleibt zulässig | Erneutes Importieren derselben gültigen Datei ist nach Bestätigung möglich; entweder entsteht kein zusätzlicher Eintrag oder die beabsichtigte Wiederholung wird eindeutig sichtbar gemacht | Zähler- und Versionsvergleich | INT-01; Lücke: genaue Wiederholungsregel offen |
| NT-08 | Fehlende Stimme erhält Lesbarkeit | Bei ausgefallener lokaler Stimme starten 20 synthetische Pilotäußerungen in der Zeichenansicht; die fehlende Audiofunktion wird klar angezeigt, ohne Netzausgabe | Geräte- und Oberflächenprotokoll | COM-04; Geräteprüfung im Pilot offen |

## 4. Offene Entscheidungen

1. Welche konkreten Grenzwerte gelten für Dateigröße, Archivstruktur und Importdauer?
2. Welches versionierte lokale Austauschformat wird für den ersten Piloten verbindlich?
3. Welche eindeutigen IDs und Bestätigungstexte gelten für Export, Ersetzung und Wiederholung?
4. Welche Verantwortlichen und Nachweise tragen Bild, Schrift, Stimme, Datensatz und mögliche Code-Abhängigkeit?
5. Welche Browser- und App-Backupmechanismen werden auf den bestätigten Plattformen tatsächlich unterstützt?

## 5. Annahmen

- Der Pilot bleibt vollständig offlinefähig; kein Dienst ersetzt lokale Sprache.
- Es werden derzeit keine Laufzeitabhängigkeiten aufgenommen.
- Externe Browserprofile, manuelle Löschungen und nicht vom Projekt verwaltete App-Daten liegen außerhalb der Erhaltungsgarantie.
- Exporte enthalten keine personenbezogenen Fallnotizen oder realen Nutzerfälle; Prüfmaterial ist synthetisch.
- OBF/OBZ bleibt ein eigener Meilenstein und wird nicht durch interne Formatmigration als erfüllt dargestellt.

**Prüfstatus dieses Dokuments:** Spezifikation und Gegenlesung, keine durchgeführten Geräte- oder Sicherheitsprüfungen. Für Probe und Querverweise den [Zuverlässigkeitsentwurf](../01-product/RELIABILITY-REQUIREMENTS-PROPOSAL.md) und das [Sicherheitsmodell](SECURITY-MODEL.md) heranziehen.
