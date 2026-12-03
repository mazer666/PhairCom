# PhairCom · Gestaltungsübergabe und Abnahme

**Stand:** Entwurf zu [#15](https://github.com/mazer666/PhairCom/issues/15). Referenz sind die bereits erstellten Ansichten „Leinen & Petrol v2“ für Tablet, Handy, Editor und A4. Die private Figma-Datei ist nicht Voraussetzung, um diese Spezifikation zu lesen. Die neue Palette ist ein Vorschlag, kein aus Figma exportiertes Token-Set. Klickpfade, Screenreader und Gerätetests sind nicht als bestanden bestätigt.

## 1. Zwei Richtungen

| Richtung | Umsetzung | Erwartung / was zu prüfen ist |
| --- | --- | --- |
| **A · Leinen & Petrol, empfohlen** | Warmes Leinen als ruhiger Hintergrund, weiße Kacheln mit feiner definierter Kontur, dunkle Typografie. Petrol ausschließlich für Auswahl und Hauptaktion. Gleichmäßige Abstände, keine dekorativen Hintergründe oder Illustrationen zwischen Sprechfeldern. | Ruhe auf Tablet und im Editor; Kacheln und Fokus müssen auch bei Graustufen sicher unterscheidbar bleiben. |
| **B · Graphit & Kobalt, Alternative** | Kühler Hintergrund, weiße Kacheln, markantere Graphitkontur und geradlinige Felder. Kobalt für Hauptaktionen; Typografie und Kachelidentität bleiben gleich. | Vergleich bei Blendung und hohen Kontrastbedürfnissen; nicht automatisch als barrierefreier bewerten. Visuelle Dichteeffekte und Fokus unter realen Bedingungen prüfen. |

Für die Entscheidung dieselbe synthetische Tafel, Aufgaben und Gerätegröße verwenden. A ist die Empfehlung für die Standardansicht. B ist eine Vergleichsvariante, keine zusätzliche Theme-Zusage vor Review. Zu beiden bleibt Druck neutral, ohne farbige Flächen als Bedeutungsträger.

## 2. Tokens und Komponenten

| Token | Wert | Wirkung |
| --- | --- | --- |
| `canvas.warm`, `surface` | #F6F1E8, #FFFFFF | Fläche, Kachel und Panel |
| `ink`, `ink.secondary`, `outline` | #182B2A, #4E615E, #6F817D | Text, Hilfstext, erkennbare Grenze |
| `action`, `selected.surface` | #145A53, #D9EDE7 | Hauptaktion, Auswahlfläche inkl. Symbol/Markierung |
| `focus`, `error.ink`, `error.surface` | #123F97, #862B20, #FBE9E3 | Sichtbarer Fokus bzw. Fehler, nie nur Farbe |
| `alt.canvas`, `alt.ink`, `alt.action` | #EEF1F5, #17202B, #153B91 | Vergleichsvariante B |
| `type.label/body/title` | 16/18/24 als Startwerte; Zeilenhöhe ≥1,3 | Systemschrift, Textvergrößerung und Umbruch erlauben. Zahlen sind Designwerte, keine festen Grenzen. |
| `space`, `radius`, `focus.width` | 4/8/12/16/24/32; Radius A 12, B 4; Fokusring 3 mit 2 Abstand | Logische Einheiten; Web in CSS-Pixeln, App-Mapping im Spike messen |
| `target.board.minimum` | 44 × 44 CSS-Pixel gemäß ACC-01, App-Ziel entsprechend überprüfen | Layout muss mindestens diese aktive Fläche ermöglichen |

Berechnete Kontrastpaare der vorgeschlagenen Palette nach [WCAG 2.2](https://www.w3.org/TR/WCAG22/): ink / leinen 13,17:1; muted / surface 6,57:1; surface / petrol 8,02:1; petrol / selected 6,58:1; outline / surface 4,11:1; outline / leinen 3,65:1; focus / surface 9,62:1; focus / selected 7,89:1; error / errorBg 7,51:1; graphite / cold 14,50:1; surface / cobalt 10,16:1. Statische RGB-Paare geprüft; kein Gesamturteil. Fokus auch gegen Akzentfläche mit hellem Abstand, auf dunklem Hintergrund und an Scrollkanten real prüfen.

| Element | Zustand und Reaktion | Nicht zulässig |
| --- | --- | --- |
| Sprechkachel | Normal: Symbol und optional sichtbares Label; aktiviert: lokale Aktion plus deutliche Rückmeldung; ausgewählt: persistent markiert nur wo semantisch passend; Fokus: separater Ring; leerer Slot bleibt frei und nicht fokussierbar. | Fokus löst keine Aussage aus. Ausgeblendete Felder rücken nicht nach. Keine zufällige Doppelaktivierung; absichtliches Wiederholen bleibt möglich. |
| Satzleiste | Sprachaktion, letzten Baustein entfernen, Äußerung löschen. Leerer Entwurf sichtbar benannt; unerreichbare Aktion aktiv nur, wenn sinnvoll ausführbar. Bei fehlender Stimme bleibt Ausdruck sichtbar. | Keine Wiederherstellung der Satzleiste nach Neustart, keine Historie, kein Overlay über Kernfeldern. |
| Navigation | Klarer Rückweg zur Haupttafel; Rücksprung an auslösendes Feld, andernfalls eindeutig benannten Ersatz fokussieren. | Keine vom Ablauf abhängige Erlaubnis zur Kommunikation. Kein Fokus in versteckte Elemente. |
| Editor | Separater Entwurf, Vorschau, Rückgängig und „Tafel verwenden“. Geschützt: lesbare Erklärung und Rückweg. Im Fehlerfall bleiben aktive Tafel und letzter gültiger Stand verfügbar. | Kein Drag-Zwang und kein stilles Überschreiben des aktiven Stands. |
| Status | Ikon plus Text, als Screenreader-Status ankündigen, ohne Fokus zu stehlen. Beispiel: „Keine Offline-Stimme verfügbar. Du kannst die Tafel weiter verwenden.“ Fehler nennt nächsten Schritt. | Keine Modalität im Kommunikationspfad, kein stiller Netzausweichweg, keine personenbezogenen Daten in Protokollen. |
| A4 | Gleiche Tafelfassung, Slotabfolge, freie Felder, Labels und Symbole; Darstellung für Farbe/Graustufen. | Keine Sortierung, keine nachträgliche Textkürzung, keine Vorschau als Ersatz für den physischen Ausdruck. |

## 3. Raster und responsive Regeln

- **Tablet hoch/quer:** Überschrift und Haupttafel zuerst, Bedienelemente können zwischen Kopf/Fuß wechseln. Kachelposition, -ID und Zuordnung zur Zeile/Spalte bleiben gleich. Zwei Zustände mit identischem K4-Beleg vergleichen.
- **Schmales Handy:** Den fit-fähigen 4×4-Startentwurf zuerst prüfen, Randabstände und Zierflächen reduzieren. Bei größerer Tafel oder Schrift einen klar gekennzeichneten Scroll-/Vergrößerungsbereich mit fester Ordnung anbieten, ohne Zielgrößen zu verkleinern. Der bewusst gewählte Alternativraster-Entwurf bleibt eine getrennte Tafelfassung, kein automatisches Umordnen. Kernäußerungen in allen beanspruchten Ansichten erreichbar halten; nicht gleichzeitig eine redundante Aktivierungsreihe und eine unklare zweite Fokusfolge einführen.
- **Desktop-Editor:** Raster neben Eigenschaften; bei schmaler Breite Eigenschaften unterhalb oder in separatem Editorbereich. Tab-Reihenfolge folgt der sichtbaren Arbeitsreihenfolge und bleibt deterministisch. Tastaturweg für Position/Ersetzen unabhängig vom Zeigegerät. Kein modaler Editor über einer gerade benutzten Tafel.
- **Große Schrift, ohne Farbe oder Ton:** Umbruch oder bewusstes alternatives Layout statt stiller Trunkierung. Für sehr lange Labels Anzeige und erreichbaren vollständigen Namen testen, darunter A4. Meldungen und Auswahl haben Text oder Formmarken. Überlappungen bei Zoom/Drehung oder abgeschnittene Fokusindikatoren sind Prüfblocker.

## 4. Ablaufkarten und Evidenz

Nutze für alle Abläufe K4/U4 aus der [Vergleichsbaseline](../../docs/09-research/benchmark-baseline.md). Vom Start auf direkte Auswahl bzw. „Vorbereiten“ abzweigen. Reine Fokusbewegung zählt nicht als Aktivierung. Beispiele sind altersneutral und synthetisch.

| Fall | Start → Handlung → Endzustand | Nachweis und Status |
| --- | --- | --- |
| UX-01 · Ausdruck (COM-01/03) | Haupttafel → Nein/Hilfe/Pause, danach Äußerung korrigieren → Handlung sichtbar und absichtlich wiederholbar; kein Editor, Konto oder Dialog. | Tablet und schmales Handy, Touch sowie nach Umsetzung Tastatur/Screenreader. Aktivierungen und Fokusfolge dokumentieren. Praktisch NOT RUN. |
| UX-02 · Zurück (COM-02/05, ACC-01) | Haupttafel → Untertafel → klar benannte Rückkehr → ursprüngliches Feld oder benannter Fallback im Fokus; Rasterposition unverändert. | Tablet Hoch/Quer, Zoom und schmale Ansicht; Slotliste vorher/nachher. Bewegung weder per Farbe noch Ton allein. Praktisch NOT RUN. |
| UX-03 · Vorbereiten und drucken (EDU-01–03, GEN-01/02) | Editor → Vorlage duplizieren → eine Änderung rückgängig → A4-Vorschau → zurück zur unveränderten aktiven Tafel. | Selbstverwalteter Alltag und begleiteter Familienablauf separat; kein Drag-Zwang. Ausdruck und Graustufe separat in M1 prüfen. Praktisch NOT RUN. |
| UX-04 · Ohne Stimme (COM-04, LOC-01) | Auf aktueller Tafel Offline-Stimme entziehen → Aussage auslösen → nicht blockierende Meldung; Ausdruck sichtbar, Wiederholung nach verfügbarer Stimme bewusst möglich. | Vorab Zustände zeigen; später Gerätetest mit kontrollierter Verfügbarkeit und Netzbeobachtung. Praktisch NOT RUN. |
| UX-05 · Fehler und Wiederaufnahme (GEN-02, LOC-01) | Geschützten Editor öffnen oder Schreibfehler im Entwurf → Hinweis und Rückweg → letzte gültige Tafel nutzbar; keine überraschende Aktivierung. | Prüft Belege aus #2/#4: flüchtige Äußerung nicht exportierbar, Schreibabbruch getrennt von Browserprofilverlust. Praktisch NOT RUN. |

**Offen vor #6:** Verifizierbarer Klicktest für alle vier Pflichtabläufe, insbesondere Tablet Hoch/Quer und Ausfallzustand; Freigabe der visuellen Richtung erst nach dem Designreview. Das vorhandene mobile und A4-Bildmaterial bestätigt statische Ansichten, keine verketteten Navigationen. Echte Bedienproben, Kontrast im gerenderten Produkt, unterstützte Bedienhilfen und A4-Ausgabe getrennt nach #7 bzw. M1. Die Vorschläge zu Zuverlässigkeit und Datenschutz sind mit den hier vorgesehenen Zuständen vereinbar; ihre kanonische Übernahme entscheidet #6.
