# PhairCom · Prüfnachweis der Klickdemo

**Umfang:** Privater HTML-Designprototyp „Leinen & Petrol“, Stand 3. Dezember 2026. Nur synthetische K4/U4-Tafeln, keine echte Audioausgabe, kein persistenter Speicher, keine Dateifreigabe und kein Produktcode. Der private Zugangslink gehört nicht ins Repository.

| Fall | Eingabe und beobachtetes Ergebnis in Chrome | Ergebnis für die Demo |
| --- | --- | --- |
| UX-01 · Ausdruck | Nein, Hilfe, Pause gewählt; Satzleiste zeigte die drei Begriffe. Ein Wort zurück entfernte Pause. | PASS |
| UX-02 · Untertafel | Mehr öffnete die zweite Tafel. Zur Haupttafel stellte Ausgangsansicht und Fokus auf Mehr wieder her. | PASS |
| UX-03 · Editor und A4 | Wasser durch Jause ersetzt, rückgängig gemacht und erneut ersetzt. A4 zeigte Jause am selben Slot; Graustufen ließen sich einschalten. Nach Rückkehr zur aktiven Tafel war der ursprüngliche Slot weiterhin Wasser. | PASS |
| UX-04 · Ohne Stimme | Simulierten Stimmfehler aktiviert. Die Tafel blieb anklickbar, Pause wurde zur Aussage ergänzt und die visuelle Ausgabe blieb sichtbar. | PASS |

Desktop-Vorschau 1363 × 936 CSS-Pixel. Zusätzlich Chrome-Viewport-Simulation mit 390 × 844 (schmal), 768 × 1024 (Tablet hoch) und 1024 × 768 (Tablet quer): vier gleichbleibende Spalten, kein horizontaler Seitenüberlauf, Ausdruck/Navigation/Stimmhinweis/A4 erreichbar. Kleinste gemessene Seite eines aktiven Sprechziels: 67, 84 bzw. 113 CSS-Pixel, gerundet. Das ist keine WCAG-Konformitäts- oder Hardwareaussage.

**NOT RUN:** Android-Hardware und verifizierte Öffnung im Client des Projektinhabers, reale Audio- und Offline-Funktion, Screenreader-/Zoom-Matrix, physischer Ausdruck, Gerätedrehung einer installierten App, Nutzerbeobachtung und UX-05. Demo-Klickpfade sind von Geräte- und Freigabe-Nachweisen getrennt. Visuelle Richtung weiterhin offen für Owner-Freigabe in #6.
