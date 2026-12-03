# PhairCom · M0B-Browser-Experiment

Isolierter, wegwerfbarer 4×4-Prototyp für #7. Keine Produkt-App und kein Tauri-/Rust-Build. Die Tafel nutzt synthetische, feste Textfelder; Symbolbibliothek, Editor, Sprachadapter und Nutzerdaten fehlen bewusst. Das Eulenzeichen übernimmt die Farben des gewählten Designs.

## Start

In diesem Ordner `python3 -m http.server 8766 --bind 127.0.0.1` ausführen und `http://127.0.0.1:8766/` öffnen. Den Hinweis zur Offline-Vorbereitung abwarten. Der vorbereitete Start benötigt einen Service Worker (localhost oder HTTPS); eine Datei-URL genügt dafür nicht. Andere Browserprofile oder gelöschte Websitedaten brauchen eine neue Vorbereitung. Bei jeder bewusst veröffentlichten Änderung der Offline-Ressourcen die Cache-Version in sw.js hochzählen. Update und Wiederherstellung sind in diesem Experiment nicht implementiert.

Für den automatisierten Test Node.js, Playwright und Chromium im Testsystem bereitstellen (keine Laufzeit-Abhängigkeiten). `node smoke.cjs` startet selbst einen kurzlebigen localhost-Server. Falls nötig `CHROMIUM_EXECUTABLE` und `NODE_PATH` auf die lokale Testinstallation setzen. Mit `PHAIRCOM_PRINT_PDF` kann der Test eine Druckdatei erzeugen.

## Beobachtet · 3. Dezember 2026

Linux x86_64, Headless Chromium 158.0.8127.0; 320 × 740 und 390 × 844 CSS-Pixel, keine realen Mobilgeräte. JS-Syntaxprüfungen erfolgreich.

| Beleg | Ergebnis |
| --- | --- |
| ACC-01 / COM-02, Browser-Teilprüfung | Fünf Designs, gleiche 16 Slots und Geometrie, Fokus durch Wechsel stabil, 44 px Mindestziel am 390-px-Viewport; sechs ausgewählte Kontrastpaare je Design. Enter/Leertaste aktivieren die visuelle Ausgabe. Wiederholung erzeugt eine erneute Statusänderung, aber Screenreader-Ausgabe nicht geprüft. |
| LOC-01 / PLT-02, Browser-Teilprüfung | Lokaler Profilneustart mit gestopptem Server und Offline-Modus: vorbereitete URL öffnet, gewähltes Design bleibt, letzte Äußerung bleibt nicht gespeichert, Tafel ist bedienbar. Unbekannter Designwert fällt auf Standard zurück; gesperrter Speicher blockiert weder Wechsel noch Ausdruck. |
| EDU-03, PDF-Teilprüfung | Einseitige A4-PDF im Testbrowser, 16 Texte extrahierbar, monochromes Drucklayout ohne Einstellungen oder aktuelle Äußerung. Kein physischer Ausdruck. |
| Nicht ausgeführt (NOT RUN) | F07-AC-01/03/04, vollständige F07-AC-02/05; echte App-Builds, reale Android-/macOS-/iOS-/Windows-/Linux-Geräte, TalkBack/VoiceOver, lokale Stimme und Sprechlatenz, externe Backups, Update-Recovery, physischer Druck. Web-Browser-Teilbelege sind kein Plattform-PASS. |

Nächster Schritt: tatsächliche Geräte und Versionen, installierte lokale deutsche Stimme und Druckroute erfassen; separat startbare Android-/macOS-App-Hüllen und Browserlauf gegen die vollständigen Kriterien prüfen. Kein Architekturentscheid allein aus diesem Browser-Experiment.
