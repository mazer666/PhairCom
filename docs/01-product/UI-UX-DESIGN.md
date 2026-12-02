# UI, UX und visuelle Identität
Status: Gestaltungsbriefing für M0A; keine geprüfte Umsetzung. [Arbeitspaket zum Entwurf](https://github.com/mazer666/PhairCom/issues/15).

## Gestaltungsziel
PhairCom soll auch in einer lauten, hektischen oder ungewohnten Situation leicht lesbar und vorhersehbar sein. Die Oberfläche richtet sich an Menschen jeden Alters. Ihre visuelle Qualität entsteht durch klare Typografie, eine erkennbare eigene Symbolsprache und sorgfältig gestaltete Zustände. Effekte sind entbehrlich, Orientierung nicht.

## Zwei Arbeitsflächen
| Fläche | Start und Priorität | Was zurücktritt |
| --- | --- | --- |
| **Kommunizieren** | Direkt auf die zuletzt benutzte bzw. gewählte Tafel. Große Kacheln mit vertrauter Position; «Nein», «Stopp», «Hilfe» und «Pause» bleiben schnell erreichbar. Eine sichtbare Rückkehr zur Haupttafel. Satzleiste nur bei Bedarf. | Kein Konto, keine verpflichtende Einführung, keine Formatierungsleiste und keine spontanen Layoutvorschläge. Kein Audiozwang. |
| **Vorbereiten** | Separate Oberfläche mit Vorlage, Bearbeitung und Vorschau. Klarer Wechsel zu «Tafel verwenden». Änderungen rückgängig machen, bevor die Tafel freigegeben wird. | Details zu Pack, Ausgabeformat und Metadaten erst auf Nachfrage. Drag-and-drop ist Komfort, nie Voraussetzung. |

Ein unerfahrener Mensch kann sich orientieren; erfahrene Nutzer:innen dürfen selbst konfigurieren. Ein geschützter Editor darf die Kommunikation nie blockieren. Auf schmalen Geräten hat die gewohnte räumliche Anordnung Vorrang: aus Sprechfeldern keine automatisch umsortierte responsive Liste machen. Wenn eine andere Rastergröße sinnvoll ist, als bewusste alternative Tafel mit Vorschau konfigurieren; bei großer Schrift nicht still kürzen oder Schaltflächen verdecken.

## Visuelle Richtung, die der Prototyp prüfen soll
Als Startpunkt: warme neutrale Flächen, dunkle kontrastreiche Schrift, eine zurückhaltende Akzentfarbe (z. B. Petrol), großzügige Abstände und einheitliche Piktogramme. Im Vergleich eine stärker kontrastorientierte grafische Richtung testen. Farben sind Orientierungshilfe, keine Voraussetzung für Verständnis. Keine infantilen Dekofiguren, kein blinkender Fokus, keine Zeitlimits für Eingaben. Kritische Aussagen brauchen stabile Position und klare Beschriftung unabhängig von Farbe.

Festzulegen sind Tokens für Typografie, Abstände, Fokus und Farbrollen und Beispiele für Kachel, Navigation, Satzleiste, Auswahl, Editor und A4. Interaktionszustände normal, gewählt, fokussiert, deaktiviert und Fehler sichtbar unterscheiden, soweit einschlägig. Fehler in Alltagssprache: Was ist passiert, was geht weiterhin, wie kann ich weitermachen? Nutzbare Inhalte bleiben erhalten.

## Prüffälle
| Fall | Abnahme |
| --- | --- |
| Schnelle Äußerung | Von der Haupttafel erreichen Testpersonen «Nein», «Hilfe» und «Pause» ohne Suche, Moduswechsel oder Hilfsdialog. Aus Untertafeln ist die Hauptebene eindeutig erreichbar. |
| Eigenständig und begleitet | Erwachsenenszenario und Familien-/Bildungsablauf nutzen denselben Kern; der Wechsel zum Editor ist bewusst, und zum Kommunizieren führt ein klarer Weg zurück. |
| Anpassung und Druck | Vorlage ändern, Änderung rückgängig machen und A4-Vorschau finden. Beschriftung, Reihenfolge und Raster stimmen auch in Graustufen überein. |
| Kein Ton / kein Netz | Sichtbarer Hinweis ohne Blockade; die Tafel bleibt bedienbar, und der Fehler führt nicht zu einer stillen Online-Ausweichlösung. |
| Zugänglichkeit | Entwurf mit schmalem Handy, Tablet in Hoch- und Querformat, großer Schrift und ohne Farbe zeigen. Im Produkt Hauptwege mit Touch, Tastatur und Screenreader prüfen; Fokus, zugängliche Namen, Kontrast und Zielgrößen dokumentieren. |

Zielstandard: [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/), mit bewusst großen Bedienflächen gemäß ACC-01. Ein Entwurf allein gilt nicht als Accessibility-Nachweis. Bei Bedienproben Aufgaben ohne Vorsagen stellen, Fehlwege und Stellen mit Hilfebedarf erfassen und kritische Befunde vor Freigabe beheben. Fehlende Tests als NOT RUN ausweisen. Keine personenbezogenen Angaben ins Projekt übernehmen.

**Freigabe:** Vor App-Implementierung die visuelle Richtung anhand eines klickbaren Entwurfs entscheiden. Vor M1-/Pilotabnahme die Hauptwege auf realen Geräten nachweisen; Qualitätsziel ist kein Ersatz für beobachtete Ergebnisse.
