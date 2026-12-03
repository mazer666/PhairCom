# M0B · Android-Abnahme am physischen Gerät

Nur synthetische Tafel, eigener Test-App-Identifier, kein Update einer produktiv installierten App. Browser und Android getrennt protokollieren. Baseline: D-02, COM-02/04, ACC-01, LOC-01, EDU-03, F07-AC-01/03/04/05.

## Vor dem Lauf

- APK-Commit und Hash, Android-Modell/Architektur/Build, WebView-Version, TalkBack-Version, bei Bedarf Tastaturtyp, TTS-Dienst/Stimme/Sprache, Druckdienst und Drucker notieren. Keine Seriennummern, Konten oder echten Tafeln protokollieren.
- Offline-Start und Netzbeobachtung separat: Erststart nach sauberer Installation ohne vorheriges Öffnen im Flugmodus; WLAN und mobile Daten aus, kein Entwicklungsserver. Später bei verfügbarem Netz die App- und Stimmaktivität in einem autorisierten, separaten Testnetz von der Grundlast unterscheiden.
- Externe Wiederherstellung nur mit eigenem exportiertem Prüfpaket testen. Ein lokaler Theme-Wert ist kein Backup-Beleg.

| ID | Schritt und erwarteter Nachweis | Status ohne physisches Gerät |
| --- | --- | --- |
| AND-M0-01 | Vom Launcher offline neu starten. Alle 16 Felder sichtbar, Nein/Stopp/Hilfe/Pause in erster Reihe. Eine Aktivierung zeigt genau die gewählte Äußerung; absichtliches Wiederholen ist möglich. Erststart, Force-Stop und erneute Öffnung getrennt prüfen. | NOT RUN |
| AND-M0-02 | TalkBack alleine, dann externe Tastatur: Felder werden mit verständlichem Namen und Rolle angesagt, Aktivierung und Fokus funktionieren, deutlicher sichtbarer Fokus. Fünf Designs einmal durchgehen; kein Wechsel von Slot, Fokus oder Ausdruck durch passive Navigation. | NOT RUN |
| AND-M0-03 | Testoption „Lokale Stimme verwenden“ ausdrücklich einschalten. Mit dem Android-TTS-Adapter: passende, installierte Stimme auswählen, die kein Netz erfordert. 20 synthetische Aktivierungen bei abgeschaltetem Netz, Eingabe- und nachweisbaren Audiobeginn je Probe erfassen, p95 nach Nearest Rank (19. Messwert von 20) ≤800 ms. Ein API-Callback ist kein hörbarer Audiobeginn; unhörbare, ausgelassene oder abgebrochene Proben bleiben Fehler. Dieselben 20 Texte/gleiche Lautstärke für den Vergleich verwenden. Fehlende Stimme oder Stimme mit Netzpflicht simulieren: visueller Ausdruck bleibt nutzbar, Audio ausdrücklich nicht bestanden; nie automatisch auf eine Netzwerkstimme ausweichen. | NOT RUN, TTS-Adapter im Quellcode, noch ohne physische Audioprüfung |
| AND-M0-04 | Design ändern, App beenden und neu starten: Auswahl bleibt erhalten, Äußerung nicht. Export/Restore, unterbrochene App-Aktualisierung und Schreibfehler mit separatem Testbestand nach Implementierung prüfen. | NOT RUN |
| AND-M0-05 | Mit „A4 drucken“ den Android-Systemdialog öffnen und zunächst abbrechen. Die Tafel muss unverändert nutzbar bleiben. Erneut öffnen, A4 Hochformat wählen und lokal als PDF speichern; genau eine monochrome Seite mit 16 Labels in festen Zellen, ohne Auswahl oder Theme. Nicht-A4 und zu große Ränder müssen erklärbar abgelehnt werden. Anschließend bewusst einen zugelassenen Druckdienst wählen und auf A4 physisch drucken: Raster, Lesbarkeit, Beschnitt und Größenanpassung protokollieren. PDF ohne Papier ist nur Teilbeleg. | NOT RUN, Systemdialog und Papier nicht am Gerät geprüft |

Quellen: [Android TTS Engine](https://developer.android.com/reference/android/speech/tts/TextToSpeech.Engine), [TTS-Callbacks](https://developer.android.com/reference/android/speech/tts/UtteranceProgressListener), [Android-Druckadapter](https://developer.android.com/training/printing/custom-docs).
