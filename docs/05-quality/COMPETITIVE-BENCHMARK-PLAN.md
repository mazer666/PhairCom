# PhairCom · Wettbewerbs- und Nutzungsbenchmark

**Status:** Protokoll v0.1. Es wurden für diese Spezifikation Anbieterquellen geprüft, keine Konkurrenzprodukte praktisch getestet. Ziel: bessere Entscheidungen für [Issue #5](https://github.com/mazer666/PhairCom/issues/5), die Baseline und die Pilotabnahme.

## Referenzen mit klarer Rolle

| Referenz | Dokumentierte Stärke | Konsequenz für PhairCom |
| --- | --- | --- |
| [AssistiveWare Proloquo2Go](https://www.assistiveware.com/products/proloquo2go) und [feste Kernwortpositionen](https://www.assistiveware.com/support/proloquo2go/vocabulary-grammar/edit-template) | Ausbau vom Einzelwort zu komplexeren Aussagen, gemeinsame Kernpositionen, alternative Bedienung | Wachsender Wortschatz ohne Neuorientierung ist Qualitätsmaßstab, kein angeblicher Alleinstellungsfaktor. Sprach- und OS-Unterschiede beachten. |
| [Smartbox Grid 3](https://hub.thinksmartbox.com/knowledgebase/alternative-access-in-grid-3/) | Anpassung für alternative Zugangswege, darunter Schalter und Blicksteuerung | Als Maßstab für vorhersehbare Navigation und Einstellungen nutzen. Keine Gleichwertigkeit behaupten, sofern ein Zugangsweg fehlt. |
| [Cboard](https://www.cboard.io/en/help/) und [dokumentierte Offline-Unterstützung](https://www.cboard.io/en/) | Offene Tafeln, OBF, PDF-Ausgabe und Offline-Unterstützung in benannten Browserprofilen | Hauptvergleich für Browser, Ausgabe und Austausch. Offenheit, Druck und OBF allein sind kein Vorsprung. |
| Bestehender analoger Ablauf | Kein technisches Gerät erforderlich; Vergleich der Vorbereitung und Vertrautheit | Papier als echte Rückfallebene und faire Prozessbasis, nicht als Vergleich von Sprachfunktionen. |

Wenn ein System für einen Lauf nicht dieselbe Sprache, Plattform oder Funktion anbietet, die Zelle als nicht vergleichbar kennzeichnen. Stärke in einem anderen Profil ankündigen nur, wenn dieses gemessen wurde. Produktdokumentation bestätigt Eigenschaften, nicht Güte oder Geschwindigkeit.

## Standardisierte Aufgaben

| Lauf | Aufgabe | Messgrößen und Abbruch |
| --- | --- | --- |
| B1 · Ausdrücken und korrigieren | Von Haupttafel «Stopp» oder «Hilfe» finden; eine selbst gewählte Aussage machen, einen Teil korrigieren, zurück. In vorbereiteter Untertafel wiederholen. | Erreichbarkeit, Aktivierungen, Fehlwege, Hilfebedarf und Ausdrucksoptionen. Nicht Kommunikationstempo oder Sprachleistung der Person bewerten. |
| B2 · Vorbereiten und drucken | Vorlage duplizieren, zwei Kacheln gegen bereitgestellte Testbegriffe ersetzen, einen Fehler rückgängig machen, A4-Export in Graustufen. | Ab geöffneter Vorlage und separat ab kaltem Start messen; Erfolg, Zeit, Zwischenschritte, Hilfe und Fehler. Physischer A4-Abgleich bei den angebotenen Druckprofilen. |
| B3 · Netz fällt weg | Einrichtung abgeschlossen; Netz vor Neustart deaktivieren. Existierende Tafel nutzen. Sprache einmal verfügbar und einmal nicht verfügbar. | Bedienbereit, sichtbare Reaktion, hörbarer Beginn falls anwendbar, Fehlermeldung, verbleibende Wege. App und Web getrennt; Web-Kaltstart als «bereits vorbereitet» beschriften. |
| B4 · Gerät wechseln | Export von einem Ziel, Import auf zweitem Ziel, erneuter Export; dann beschädigte Kopie bewusst ablehnen lassen. | Unerwartete Slot-/Inhaltsänderungen, Navigation/Assets, Exportverlust-Warnung, Schritte und Dauer. OBF separat mit unabhängiger App; PhairCom-zu-PhairCom ist kein Interop-Nachweis. |
| B5 · Zugang und Kontrast | Gleiche Schlüsselfunktionen auf geeignetem Gerät mit Tastatur, Touch und Screenreader; soweit für die Person gewünscht und geeignet. Zusätzlich vergrößerte Darstellung, kein Ton, Graustufen. | Unzugänglicher Fokus, Labels, unabsichtliche Eingabe, fehlende Rückwege, abweichendes Raster. Ein nicht vorhandener Zugangsweg wird nicht simuliert als geprüft gemeldet. |
| B6 · Symbolentscheidung | Repräsentative konkrete und abstrakte Begriffe einzeln und in Kontext zeigen; leicht verwechselbare Begriffe in Paaren statt Reihenfolge abfragen. | Erstinterpretation, Feedback zu Alternativen, wiederholte Verwechslung. Keine personenbezogenen Beobachtungen publizieren; Befund zählt für das Symbol, nicht gegen die Person. |

## Durchführung und Auswertung

1. **Vorab registrieren:** Kandidaten/Builds, Hardware, OS, Browser, Bildschirm und Zoom, Sprache und Stimme, Offline-/Cache-Zustand, Druckprofil, synthetische Tafeln, Metriken und Ausschlussgründe. Vergleichbarkeit geht vor Anzahl der Produkte. Für menschliche Tests dieselben Ziele und kurzen, gleichwertigen Einführungen bieten; Reihenfolge wechseln, damit Lernen nicht immer das zweite Produkt bevorzugt. Vergleich im vertrauten Zugriff und gesondert bei einer ersten Benutzung; keine notwendige Unterstützung entziehen.
2. **Mit Nutzer:innen statt nur über Nutzer:innen testen:** Für die erste formative Runde sind 6–10 freiwillige UK-Nutzer:innen mit unterschiedlichen bestätigten Zugangsbedürfnissen und ergänzend 4–6 Personen für Vorbereitung/Unterstützung ein Planungsziel, keine statistische Mindestzahl für Überlegenheit. Teilnahme freiwillig, jederzeit abbrechbar, vertraute Kommunikationswege erhalten. Nur zusammengefasste Beobachtungen und synthetische Daten im Repo. Ergebnisse von Nutzer:innen und von Begleitpersonen getrennt ausweisen. Prüfung mit Tastatur, Screenreader und je nach Ziel OS-Bedienhilfen ersetzt keine Beteiligung, Beteiligung ersetzt keine Standardprüfung.
3. **Technische Wiederholungen:** Je Profil mindestens 20 Kaltstarts und gemäß COM-04 20 Sprachaktivierungen als Pilot-Stichprobe; Zielprofile benennen. Für sichtbare Reaktion mindestens 100 vorab definierte Aktivierungen nach dokumentiertem Warm-up. p95 als Rangposition aufsteigend, Rundung nach oben; p50 und schlechtesten Wert mitgeben. Eingabe- und Anzeige-/Audio-Zeitpunkte konsistent messen. Keine Vergleichszeit für fehlende Funktionen. Offline- und Ansichtsvarianten nicht zusammenmitteln.
4. **Rückschläge zählen:** Abbruch, Hilfe, falsches Ziel, verloren gegangener Zustand und ungetesteter Pfad als eigene Kategorie. Pro Aufgabe Erfolg und Verteilung der Zeiten zeigen; fehlgeschlagene Läufe nicht aus dem Bericht löschen. Die Zeitwerte der Personen dienen der Produktanalyse, nicht einem Ranking von Personen.
5. **Internes Vorsprungsziel:** In einem gültigen Paarvergleich beim Vorbereiten/Drucken mindestens 20 % niedrigerer Median der erfolgreich abgeschlossenen Zeiten **und keine niedrigere Erfolgsquote** als die Referenz; gleichzeitig keine neu blockierte Kernäußerung, keine Verschlechterung des geprüften Zugangs und kein Datenverlust. Bei kleiner Gruppe nur als Richtungssignal mit n, Spannweite, Einzelbefunden und Limitierungen melden. Wenn die Differenz unklar oder die Hilfe gestiegen ist, neue Hypothese und Wiederholung statt Siegerbehauptung.
6. **Belege:** anonymisierte Summen, Timing-Rohwerte aus synthetischen technischen Läufen, Screen-/Print-Referenzen ohne private Daten und Prüfprotokoll mit Version, Verantwortlichkeit und Reproduktionsweg. Status: PASS, FAIL, BLOCKED, NOT RUN oder INCONCLUSIVE. Anbieterangaben führen wir getrennt von beobachteten Ergebnissen. Kritische Befunde werden einzeln mit Schwere und zugehöriger Requirement-ID erfasst.

| Schwere | Einordnung | Aktion |
| --- | --- | --- |
| Blocker | Kritische Äußerung unerreichbar; notwendige Bedienhilfe fehlt; Datenverlust; ungewollte Übermittlung | Zielprofil oder Pilot nicht freigeben, erneut am selben und einem passenden zweiten Pfad testen. |
| Wesentlich | Fehlweg oder Hilfe regelmäßig nötig; häufige Paarverwechslung; Druck-/Austauschabweichung | Beheben, protokolliert nachprüfen oder Umfang ausdrücklich einschränken und begründen. |
| Gering | nachvollziehbarer optischer oder sprachlicher Feinschliff ohne Nutzungsblockade | Nach Nutzen priorisieren und aufnehmen. |

Ergebnisformat pro Lauf: **ID · Versionen und Profil · Aufgabe · n/Versuche · Erfolg/Hilfe/Fehlwege · Zeiten · Befunde · Beleg · Status · nächster Schritt**. Ein Release-Vergleich wird unabhängig nachvollzogen; nicht durch ein einziges Gesamtranking ersetzen.
