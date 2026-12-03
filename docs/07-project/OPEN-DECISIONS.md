# M0A-Entscheidungen und Freigabe für M0B

**Status:** Für den isolierten Technik-Spike freigegeben. Bezug: [M0A-Review](../05-quality/reviews/M0A-BASELINE-REVIEW.md) und [#6](https://github.com/mazer666/PhairCom/issues/6). Referenzen: Klickbeleg `8ce908fa4c9b9abce0297021f16e69ff8585d29e`, Plattform-Prüffälle `8913756a43279c167d5ae6e4770de7555e96f7d0`.

## Beschluss vom 3. Dezember 2026

- **D-01 freigegeben und erweitert:** Leinen & Petrol als Startdesign. Fünf manuell wählbare Designs: **Hell**, **Dunkel**, **Leinen & Petrol**, **Graphit & Kobalt** und **Kontrast+**. Die beiden letztgenannten Namen und ihre genaue Ausgestaltung sind umsetzbare Designvorschläge, keine eigene Owner-Freigabe. Die Auswahl ist lokal/offline verfügbar und bleibt nach Neustart erhalten. Sie ändert keine Kacheln, Symbole, Reihenfolge, Kernäußerungen, aktive Tafel oder Sprechlogik. Sie ist per Tastatur und Screenreader bedienbar, ohne Farbcodes als einzige Zustandsmarkierung. Druck bleibt hell und separat optimiert. Kontrast+ ergänzt, ersetzt aber nicht die Kontrast- und Fokusprüfung aller fünf Designs.
- **D-02 freigegeben als Prüfziele**, nicht als gemessene Leistung.
- **D-03 freigegeben für den isolierten #7-Technik-Spike.** Keine Architektur-, Produkt-, Pilot- oder Auslieferungsfreigabe. Alle noch nicht ausgeführten Geräteprüfungen bleiben NOT RUN.

## Ursprüngliche Empfehlung und Grenzen

| Entscheidung | Empfehlung | Nicht zugleich freigegeben |
| --- | --- | --- |
| D-01 · Visuelle Richtung | **Leinen & Petrol** als Standardrichtung für den Spike. Graphit & Kobalt bleibt ein Vergleichsentwurf. Vier Pflichtabläufe in der privaten Klickdemo geprüft; Gerätegrößen simuliert. | Keine Aussage zur Zugänglichkeit oder Funktion des späteren Produkts. |
| D-02 · Messgrenzen | **Als Ziele für die geprüften Profile übernehmen:** Kernäußerung in 1 Aktivierung auf der Haupttafel, in höchstens 2 aus vorbereiteten Untertafeln. Sichtbare Rückmeldung p95 ≤100 ms, vorbereitet bedienbarer Kaltstart p95 ≤2 s. COM-04 p95 ≤800 ms gilt bereits in der Entwurfsbaseline. Das 20-%-Ziel bleibt eine interne Vergleichshypothese mit mindestens gleicher Erfolgsquote, kein Verkaufsversprechen. | Kein Messwert behauptet. Blockierte Kommunikation, Datenverlust oder ungeprüfter benötigter Zugang können nicht durch gute Zeitwerte kompensiert werden. |
| D-03 · M0B-Start | **Baseline für den isolierten #7-Technik-Spike freigeben.** Zuerst ein reales Android-Gerät mit TalkBack, einen Apple-Silicon-Mac mit VoiceOver und Chrome als eigenen Weblauf bestätigen und OS-/Versionsdaten, deutsche Stimme und Druckroute protokollieren. Bei fehlender Hardware nur belegbare Pfade testen und die Lücke nennen. | Keine Architektur-, Produkt-, Pilot- oder Store-Freigabe. Kein neues Release, kein Kauf und keine Nutzung eines privaten Geräts ohne vorhandenen autorisierten Zugang. |

## Für den Spike übernehmen und später prüfen

- **COM-03/04:** Eine physische Eingabegeste soll nicht versehentlich mehrfach auslösen; absichtlich dieselbe Aussage erneut aktivieren bleibt möglich. Fehlende Stimme blockiert keinen visuellen Ausdruck, ist aber kein Audio-PASS. Offline-Funktionsprüfung und instrumentierter Netztest bei erreichbarem Netz sind getrennte Nachweise.
- **LOC-01 / PLT-01/02:** Bei Schreib- und Update-Fehlern letzte bestätigte Daten erhalten oder einen nachvollziehbaren Wiederanlauf bereitstellen. Browserspeicher kann verloren gehen; nach expliziter Profilbereinigung nur Wiederherstellung aus externer Kopie einplanen. Bewusst ausgelöste Datei- und Druckwege stellen jeweils eine eigene Betriebssystemgrenze dar. Vorbereitete Kacheltexte gehören zur Tafel, flüchtige Äußerungen und Sprechhistorie nicht in Sicherungen oder Support.
- **INT-01 / SYM-01:** Ungültige/unbekannte oder nicht zugelassene Pakete vor Schreibvorgängen zurückweisen. Empfohlener Konfliktdialog: sicher abbrechen als Standard, bewusst als Kopie übernehmen, Ersetzen nur mit klar benannter Auswirkung. Genaue Größenlimits erst für den Importadapter nach dokumentierter Ressourcenprüfung festlegen. Ungeklärte Bild-, Schrift-, Stimm- oder Datenrechte blockieren die jeweilige Auslieferung, nicht den Spike mit selbst erstellten synthetischen Testdaten.
- **Nachweisplanung:** REL-03–08 und NT-01–08 bleiben Kandidaten und Zusatztests, keine neuen Baseline-IDs. Keine dauerhafte Doppelregistrierung. Zusätzliche Regeln erst dokumentiert unter den betroffenen IDs entscheiden, falls der Spike eine materielle Lücke zeigt. OBF/OBZ-Interop bleibt M2, kein Teil des Spike-Go.

**Freigabeumfang:** D-01 bis D-03 wurden zusammen beantwortet; maßgeblich ist der Beschluss oben. Produktcode und Auslieferung sind nicht Teil dieser Entscheidung.
