# M0B · Android-Systemstimme: Software- und Paketprüfung

**Stand:** 3. Dezember 2026. Nur der synthetische Android-Versuch (#7), keine Produktfunktion.

- Die Sprachoption ist beim Start aus. Die Tafel zeigt jede bewusst aktivierte Äußerung unabhängig von der Sprachausgabe. Fokus allein spricht nicht. Der Aufruf überträgt ausschließlich die Nummer eines der 16 festen Felder. Bei ausgeschalteter oder fehlender Stimme, Fehler oder Timeout bleibt der sichtbare Ausdruck nutzbar.
- Die Android-Stimme wird explizit gewählt: Deutsch, als lokal ausgewiesen, keine Markierung für fehlende Installation. Unbekannte Merkmale, Netzwerkstimmen und als nicht installiert markierte Stimmen werden abgelehnt. Kein Web-Speech-, Cloud-, Download- oder Default-Voice-Fallback durch die App. Aussagen und temporäre Sprachanfragen werden nicht gespeichert. Androids Kennzeichen ist kein Nachweis echter Offline-Audioausgabe.
- **PASS · Regeltest (JDK 17):** de-AT/de-positiv, Netzpflicht, fehlende Installation, falsche Sprache, unbekannte Sprache und unzulässiger Slot negativ; alle 16 gesprochenen Labels entsprechen exakt der visuellen Reihenfolge.
- **PASS · UI-Teiltest (Headless Chromium):** simulierte native Brücke, standardmäßig stumm, keine Ausgabe auf Fokus, Tastaturaktivierung, Wiederholung, sichtbarer Fallback bei nicht verfügbarer Stimme und Brückenfehler, kein lokaler Speicher für Äußerungen.
- **PASS · APK-Paketprüfung:** ARM64-ELF, Android-TTS-Dienstabfrage und kompilierte Kotlin-Plugin-Klasse enthalten; Klartextverkehr im Manifest deaktiviert; ZIP-Integrität und APK-Signatur v2 geprüft. Größe 135764199 Bytes, SHA-256 `92288128eb6fb21bbb95223eb1ebd67b227e6061b192d7390b7dce241372d277`. Keine öffentliche Veröffentlichung.
- **NOT RUN · Gerät:** kein physisches Android-Gerät verbunden. Launcher-Start, TalkBack, hörbarer Audiobeginn, reale Offline-Funktion, Prüfung ausgehender Netzwerkaktivität, TTS-Latenz und physischer Druck bleiben offen. Die UI-Simulation verwendet keine echte Android-Stimme. Android-Druckadapter fehlt in dieser APK.

Nächster belastbarer Beleg: [Geräteablauf](../../../experiments/m0-device-spike/android/ANDROID-CHECKLIST.md), getrennt vom Browserprofil. Referenz: [Android TTS Engine](https://developer.android.com/reference/android/speech/tts/TextToSpeech.Engine).
