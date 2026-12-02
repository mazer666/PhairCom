# PhairCom · Best-in-Class-Produktspezifikation

**Status:** Qualitätsbaseline im Entwurf. Die Anforderungen und Schwellen sind Entwicklungs- und Abnahmeziele, keine Ergebnisse eines Tests oder eine Werbeaussage. Fachlich verbindliche IDs stehen genau einmal in den [Produktanforderungen](../01-product/PRODUCT-REQUIREMENTS.md). Dieses Dokument definiert Prüffälle, Prioritäten und den angestrebten Vorsprung.

## 1. Klasse und Produktversprechen

Wir messen PhairCom zunächst als **offene, lokal nutzbare Unterstützte Kommunikation (UK)** für Menschen jeden Alters, die mit Symbolen und/oder Text kommunizieren. Kernaufgabe: Eine Person kann im entscheidenden Moment selbst etwas sagen; ihre vertraute Tafel bleibt auf einem anderen Gerät und auf Papier wiedererkennbar. Auslieferungsziel: macOS, Windows, Linux, Android, iOS/iPadOS und Browser; geprüft je Profil, nicht auf Basis einer gemeinsamen Codebase behauptet. Dazulernen, eigenständige Nutzung und Nutzung mit Begleitung sind gleichwertige Ziele.

**Nicht die Klasse:** klinische Wirksamkeit, universelle Verständlichkeit von Symbolen, der größte Symbolkatalog, volle Gleichwertigkeit aller Zugangsarten an Tag eins und ein Ersatz für bestehende, individuelle Kommunikationshilfen. Digitale, gedruckte und andere vertraute Ausdruckswege ergänzen sich. UK-Fachrahmen: [ASHA](https://www.asha.org/Practice-Portal/Professional-Issues/Augmentative-and-Alternative-Communication/).

## 2. Die drei Vorteile, die wir nachweisen wollen

1. **Kommunikation bleibt verfügbar und vertraut.** Start direkt in die Tafel; Nein, Stopp, Hilfe und Pause nicht im Editor oder hinter einem Dialog verstecken. Kernpositionen bleiben beim Erweitern, Ausblenden, Drehen und in kompatiblen Ansichten unverändert; eine andere Rastergröße ist eine bewusst gewählte andere Tafel. Offline-Fehler dürfen den verbleibenden Kommunikationsweg nicht blockieren. Im Vergleich zählt, ob jemand sein Ziel findet, nicht wie schnell diese Person kommuniziert.
2. **Eine Vorlage für App, Browser und den A4-Ausdruck.** Selbst editieren oder assistiert vorbereiten, ohne laufende Tafel versehentlich umzubauen. Der Ausdruck hat dieselbe Reihenfolge, leere Plätze bleiben bewusst leer; Farbe ist keine Voraussetzung. Die Vorbereitung anderer Personen darf nie Voraussetzung für selbstbestimmte Kommunikation werden.
3. **Die Tafel gehört der Person.** Kein Konto, keine Werbung, keine Telemetrie und keine dauerhafte Äußerungshistorie. Lokales Backup, expliziter Transfer und Wiederherstellung. Unabhängiger Austausch über OBF/OBZ ist ein eigenes Abnahmeziel und nicht gleichbedeutend mit einem proprietären Backup.

## 3. Produktvorgaben pro Qualitätsbereich

### Ausdruck und Wortschatz (COM-01 bis COM-05)

- Pilotvokabular unterscheidet kontextübergreifende Wörter und situative Wörter. Abdeckung: bitten, ablehnen, unterbrechen, kommentieren, eine Frage stellen, Gefühle oder Präferenzen mitteilen und ein Missverständnis korrigieren. Kein Zwang, nur aus vorgeschlagenen Antworten auszuwählen. Beispiel: «Nein» → «anders» → «ich möchte» + «Pause»; Beispiel für eine Frage: «Wann» + «gehen wir?». Dafür Demonstrationspfade vorbereiten, keine Pflichtformulierungen für Nutzer:innen vorgeben.
- Erweiterung: zusätzliche Wörter, Untertafeln oder eine ergänzende Texteingabe nach Bedarf vorsehen. Freie Texteingabe ist kein Ersatz für zugängliche Symbole; ein Fortschrittspfad darf keine Wörter automatisch umräumen. Neue oder ausgeblendete Felder dürfen bestehende Anker und Fokusreihenfolge nicht unbeabsichtigt verschieben.
- Ausgabe: Auswahl visuell und über verfügbare Bedienhilfe eindeutig, Rückgängig vor dem Löschen der ganzen Äußerung. Schnellzugriff darf nicht im Auswahlzustand verloren gehen. Kein Internet-Fallback für Audio. Wenn Stimme fehlt, klar sagen, dass die Tafel weiter gezeigt oder bedient werden kann.

### Oberfläche und Zugang (ACC-01, GEN-01/02 und QG-07)

- **Kommunizieren** ist die Standardfläche, **Vorbereiten** eine räumlich und funktional getrennte Arbeitsfläche. Empfehlungen kommen nur auf Wunsch; keine unnötigen Banner, dekorativen Animationen, Zwangstouren oder Pflicht-Cloud.
- Visuelle Sprache: altersneutral, konsistente Typografie, Abstände und Konturen. Standard, ausgewählt, Fokus, nicht verfügbar und Fehler sind unterscheidbar, auch ohne Farbe oder Ton. Der Unterschied zwischen ausgewählt und gerade fokussiert muss sichtbar bleiben. Eigene Design-Tokens für Typografie, Abstand, Status und Fläche; keine kleinen Hilfstexte als Ersatz für eindeutige Bedienelemente.
- Touch, Tastatur und Screenreader im Pilot prüfen. Optionale Blicksteuerung und Schalterzugang nicht als vorhanden ausgeben; falls für eine teilnehmende Person erforderlich, erst mit verifiziertem Zugangsweg einsetzen. Bei Vergrößerung dürfen wesentliche Felder weder verdeckt noch still umsortiert werden. Kontrast und Zielgrößen gemäß bestehendem Accessibility-Ziel, mit manuellen und echten Geräteprüfungen. [W3C: Nutzer:innen in Accessibility-Tests einbeziehen](https://www.w3.org/WAI/test-evaluate/involving-users/).

### Symbolsprache (SYM-01/02)

- Die ersten ca. 48 Begriffe als **kuratiertes Startset**, nicht als Deckel für Ausdruck, verstehen. Verben, soziale Wörter und abstrakte Begriffe neben häufigen Nomen testen. Regionale Suchwörter und Alternativbeschriftungen (etwa «Jause», «Toilette/Klo») ohne Dopplung der Symbol-ID. Neutral gegenüber Alter und Lebensumfeld.
- Vor der Freigabe Kernbegriffe und besonders ähnliche Paare mit freiwilligen Personen im Kontext prüfen; zunächst ohne vorgegebenes Label, dann mit Label bzw. demonstrierter Situation. Bei «Hilfe» versus «Stopp» und «Pause» versus «Fertig» Verwechslungen einzeln dokumentieren, nicht im Durchschnitt verstecken. Wahrnehmung in Graustufen und kleiner Kachelgröße erneut prüfen. Abstrakte Symbole sind erlernbar; bei wiederholter Verwechslung alternative Darstellung, Text oder korrigierte Grafik anbieten.
- Jeder Asset-Eintrag hat Urheber, Quelle, Lizenz, Version und Reviewstatus. Selbst erstellte Symbole durch bearbeitbare Vektoren und nachvollziehbare Regeln pflegen. Nicht dokumentierte Drittassets gelangen nicht in Auslieferung oder Testbelege.

### Editor, Druck und Schutz vor Datenverlust (EDU-01–03, LOC-01, INT-01/02)

- Schnellpfad: Vorlage öffnen → duplizieren/ändern → Vorschau → A4 speichern oder drucken; WYSIWYG relativ zum festgelegten Raster, nicht zur Pixelgröße. Kein Fachwissen über Dateiformate und kein manuelles Aufräumen.
- Vergleich vor/nach Änderung sichtbar machen; eine vorbereitete Tafel erst bewusst verwenden. Automatische Wiederherstellung überschreibt niemals selbsttätig die letzte nachweisbar gültige Fassung. Nach Abbruch, Datenmigration oder ungültigem Import muss der letzte gültige Stand nutzbar oder explizit wiederherstellbar sein.
- Eigenes Backup/Rundlauf in M1; unabhängige OBF/OBZ-Interoperabilität in M2. Nach Fremdimport nicht nur den erfolgreichen Dialog prüfen, sondern Slots, Text, Spracheinstellungen soweit darstellbar, Navigation und Assets. Nicht unterstützte Felder vor einem verlustbehafteten Import oder Export konkret ausweisen. Keine Hintergrund-Übermittlung zur Validierung. [OBF/OBZ-Spezifikation](https://www.openboardformat.org/docs).

## 4. Abnahmeprofil

| Nachweis | Mindestmaß und Messpunkt | IDs |
| --- | --- | --- |
| BIC-AC-01 · Ausdruck sofort | Auf definierten Vorlagen sind Nein, Stopp, Hilfe und Pause aus jeder zugehörigen Untertafel in maximal zwei Aktivierungen erreichbar; auf der Haupttafel in einer. Kein Dialog, Konto oder Editor dazwischen. Spontane Äußerung, Korrektur und Rückkehr jeweils mit synthetischen Tafeln nachweisen. | COM-01/02/03/05, GEN-02 |
| BIC-AC-02 · Raster bleibt | Null ungewollte Positionsänderungen beim Ergänzen, Ausblenden, Wechseln der Untertafel, Drehen, Neustart oder Backup-Rundlauf in der definierten Geräte-/Layoutmatrix. Exakter Slotvergleich, nicht nur Sichtprüfung. | COM-02/05, EDU-03, INT-01 |
| BIC-AC-03 · Responsivität | Ziel zur Baseline-Freigabe: p95 ≤100 ms von erfolgreicher Aktivierung bis sichtbarer Rückmeldung und p95 ≤2 s bis zur bedienbaren bereits eingerichteten Tafel beim Kaltstart auf definiertem Mindestgerät. Separat COM-04: p95 ≤800 ms bis hörbarer Sprachbeginn, offline auf qualifizierten Geräten. | COM-04, QG-05, PLT-01/02 |
| BIC-AC-04 · Ohne Netz, mit Rückweg | App neu starten, Tafel nutzen und drucken/exportieren, Backup wiederherstellen. Im Web zuerst offiziell vorgesehenes Offline-Setup durchführen. Bei Stimmverlust oder Netzwerkbruch bleibt die Tafel bedienbar; kein stiller Netzwerkzugriff für Sprache, Symbole oder Kommunikation. | COM-04, EDU-03, LOC-01, PLT-01/02 |
| BIC-AC-05 · Vorlage und Papier | Ziel gemäß EDU-01: maximal 120 Sekunden ab vorgeöffneter Vorlage bis zur A4-Druckfassung in beiden vorgesehenen Abnahmeläufen. Zusatzvergleich erfasst Einstieg, Hilfe, Fehler und Gesamtzeit getrennt. Farbe und Graustufen ohne abgeschnittene Zellen; Wörter, Navigation und Rasterreihenfolge stimmen. | EDU-01/02/03 |
| BIC-AC-06 · Zugang und Ruhe | Alle primären Wege ohne Farberkennung, Ton, Ziehen oder Mauszwang bedienbar, soweit der gewählte Zugangsweg unterstützt wird; sichtbarer Fokus, zugängliche Namen, keine Fokusfalle, keine ungewollte Aktivierung beim Abbruch. Fehlende notwendige Bedienhilfe blockiert den beanspruchten Einsatz. | ACC-01, GEN-01/02, QG-07 |
| BIC-AC-07 · Verstehen | Kernbegriffe beraten und auf mindestens zwei Darstellungsgrößen und in Graustufen prüfen. Jede wiederholt beobachtete kritische Verwechslung erhält Korrektur und erneuten Test, nicht nur eine Gesamtnote. | SYM-01/02 |
| BIC-AC-08 · Daten behalten | Negativfälle: beschädigtes Paket, abgebrochene Aktualisierung, nicht verfügbare Ablage. Null Verlust bereits bestätigter Tafeln in der geprüften Fehlerfallmatrix. OBF/OBZ-Rundlauf separat mit unabhängiger Anwendung und dokumentierten Formatgrenzen. | LOC-01, INT-01/02, PLT-01/02 |

Das Zwei-Aktivierungen-Limit und neue Latenzziele sind vorgeschlagene Release-Schwellen: erst mit der Baseline beschließen und Änderungen dokumentieren. Vor Freigabe eines Geräteprofils gibt es keine Ausnahmen für verlorene Tafeln, blockierte Kommunikation oder versteckten Netz-Ersatz. Ein nicht getesteter Browser, ein fehlendes Eingabegerät oder ein fehlender Wettbewerbszugang bedeutet **NOT RUN**, kein Grün.

## 5. Freigabestufen

- **M0A:** [Vergleichsplan](COMPETITIVE-BENCHMARK-PLAN.md), Designentwurf, Prüfprofile und Ziele reviewen. Betroffene Personen vor der technischen Festlegung einbeziehen; nicht nur Begleitpersonen befragen.
- **M0B:** kleine Machbarkeitskette auf mindestens Mobilgerät, Desktop und Browser. UI-Reaktion, Audio, Raster und Recovery separat protokollieren. Kein Anspruch auf alle sechs Ziele.
- **M1:** alle M1-MUSS-Kriterien und keine kritischen Zugangs-, Kommunikations-, Daten- oder Datenschutzblocker für die Pilotprofile. Formatives Feedback ist eine Nutzbarkeitsprüfung, keine klinische Studie.
- **M2/M3:** unabhängiger Formatnachweis, vergleichende Auswertung und Freigabe jedes tatsächlich geprüften App-/Browserprofils.
- **Öffentlicher Vergleich:** Nur die konkret gemessene Stärke mit Aufgaben, Versionen, Stichprobe, Geräten, Einschränkungen und Datum benennen. «Best in Class» bleibt internes Entwicklungsziel, solange kein belastbarer und reproduzierbarer Vergleich für die klar benannte Klasse vorliegt.
