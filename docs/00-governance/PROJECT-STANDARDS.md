# Projektstandards
**Geltung:** Beiträge, Entwürfe, Reviews und Releases. Projektspezifische Anpassung des PhairDLNA-Standards.

- **Best-in-class** bedeutet einen messbaren Vorteil bei Vorbereiten, Kommunizieren, Offline-Nutzung und Druck. Kein Feature allein wegen Konkurrenzparität. Einfache Standardansicht, erweiterte Funktionen optional.
- Klare englische Namen, kleine fachliche Module und Beispiele für Einsteiger:innen. Kommentare erklären Warum, Randfälle und Invarianten statt Syntax. Ziel: ≤300 Zeilen je Quelltextdatei, ≤40 je Funktion, Komplexität ≤10, Verschachtelung ≤3. Über 500/60 Zeilen nur nach dokumentiertem Review. Messwerkzeug nach Plattformwahl festlegen; bis dahin Review.
- Zentralisierte, typisierte, versionierte Einstellungen mit sicheren Standardwerten. Keine stummen Fehler oder Ausweichpfade, die Offline-Zusagen brechen. Abhängigkeiten fachlich, sicherheitlich und lizenzrechtlich prüfen. Grenz-, Negativ- und Recovery-Fälle mitliefern.
- Anwendung lokal zuerst. Kommunikationsoberfläche ohne Konto, Werbung oder Telemetrie. Nutzungszusagen gelten pro tatsächlich geprüftem Gerät; nicht geprüfte Plattformen offen ausweisen.
- Doku ist Teil der Lieferung. Keine Platzhalter als fertig markieren. Owner-Entscheide und befristete Ausnahmen im [Entscheidungslog](DECISION-LOG.md) nachvollziehbar halten.

- **Direkt auf main, mit Nachweisen.** Änderungen vor Veröffentlichung prüfen und klein halten; keinen veralteten Stand überschreiben, keine Schutzregeln umgehen. Unabhängige Abnahme bleibt getrennt vom Zeitpunkt des Speicherns.
