# F-02 · Offline-Sprache

**Status:** Entwurf v0.2, nicht freigegeben. **Rolle:** Plattform und QA. **Meilenstein:** M1. **Anforderung:** COM-04. **Ergebnisse:** NOT RUN.

## Zweck und Grenzen
Die F-02-Ausgabe verwendet ausschließlich eine auf dem Gerät vorhandene deutsche Offline-Stimme. Eine Online-Stimme, Netzwerksynthese oder Übertragung von Texten an externe Dienste ist ausgeschlossen. Die Kommunikationstafel bleibt bei fehlender, deaktivierter oder fehlerhafter Stimme vollständig bedienbar. Fehlende lokale Audiofunktion verhindert die Audio-Pilotfreigabe, nicht die Kommunikation.

## Entwurf

### Zustände
- **Bereit:** Lokale deutsche Stimme verfügbar; Sprachstart ist zulässig.
- **Deaktiviert:** Stimme ist vorhanden, aber ausgeschaltet. Die Tafel bleibt bedienbar; ein klarer Hinweis ist sichtbar.
- **Nicht verfügbar:** Keine funktionierende lokale deutsche Stimme gefunden. Die Tafel bleibt bedienbar; die Audio-Pilotfreigabe ist nicht möglich.
- **Fehler:** Sprachausgabe schlägt fehl. Der Fehler wird sichtbar gemeldet; die Zeichenansicht bleibt nutzbar.
- **Offline:** Bluetooth und Netz sind getrennt beziehungsweise der Flugmodus ist aktiv. Es darf kein Netzzugriff erfolgen.

Vor der Ausgabe prüft die Funktion die lokale Verfügbarkeit. Ist keine Stimme verfügbar oder wurde die Ausgabe deaktiviert, wird kein Sprachstart vorgetäuscht. Der sichtbare Fallback zeigt die ausgewählte beziehungsweise aktuelle Äußerung und erklärt den Audiostatus.

## Synthetische Fixtures
Der Prüfbestand umfasst genau 20 synthetische deutsche Pilotäußerungen: „Nein“, „Stopp“, „Hilfe“, „Pause“, „Ja“, „Ich möchte“, „Ich brauche Hilfe“, „Bitte warte“, „Weiter“, „Zurück“, „Ja bitte“, „Nein danke“, „Ich verstehe nicht“, „Kannst du wiederholen?“, „Bitte sprich langsamer“, „Ich möchte eine Pause“, „Ich möchte Hilfe“, „Ich möchte etwas anderes“, „Bitte mach das noch einmal“ und „Danke“. Es werden keine personenbezogenen Daten oder fremden Marken verwendet.

## Fehlertexte und Recovery
- **Stimme nicht verfügbar:** „Offline-Sprache ist auf diesem Gerät nicht verfügbar. Die Kommunikationstafel bleibt nutzbar.“
- **Sprache deaktiviert:** „Offline-Sprache ist deaktiviert. Die Kommunikationstafel bleibt nutzbar.“
- **Ausgabe fehlgeschlagen:** „Die Äußerung konnte nicht gesprochen werden. Der Text bleibt sichtbar. Bitte erneut versuchen.“

**Positive Recovery:** Nach einem Ausgabefehler wird die gleiche aktuelle Äußerung erneut ausgelöst. Eine später verfügbare Stimme kann ohne Änderung der Tafel verwendet werden. **Negative Recovery:** Bei deaktivierter oder fehlender Stimme bleibt der Fallback sichtbar; es erfolgen kein automatischer Netzversuch und keine Umgehung der Deaktivierung. Wird die Stimme während der Ausgabe entfernt oder deaktiviert, endet die Ausgabe kontrolliert mit Fehlerhinweis.

## Accessibility, Datenschutz und Interoperabilität
Der Audiostatus wird nicht nur durch Audio oder Farbe vermittelt, sondern sichtbar textlich dargestellt und über Screenreader angekündigt. Bedienelemente besitzen eindeutige Namen, ausreichende Größe und sichtbaren Fokus. Die Zeichenansicht stellt denselben Inhalt wie die Sprachausgabe dar. Ziel ist WCAG 2.2 AA; ein Prüfsiegel wird nicht behauptet. Sprachdaten, Texte und Ausgabezustände verbleiben lokal; es werden keine Sprechprotokolle, Nutzungsdaten oder personenbezogenen Informationen gespeichert. Die Ausgabe verwendet eine dokumentierte lokale Schnittstelle, die mehrere Geräteprofile und erneute Geräteauswahl berücksichtigt, ohne eine externe Abhängigkeit aufzubauen.

## Performance-Messpunkt
Auf jedem bestätigten Pilotgerät werden nach Offline-Kaltstart alle 20 synthetischen Pilotäußerungen ausgegeben. Gemessen wird die Zeit vom bestätigten Sprachauslöseereignis bis zum erkannten Beginn verständlicher lokaler Audioausgabe. Berichtet werden 20 Einzelwerte, Median und p95 (Nearest Rank: 19. sortierter Wert bei 20 gültigen Messungen), getrennt je Gerät und Profil. Messpunkt ist der hörbare Start, nicht der Aufruf des Sprachadapters; ein fehlender oder fehlerhafter Versuch verhindert die Abnahme, auch bei guter Latenz der übrigen Versuche. **Prüfkriterium:** p95 höchstens 800 ms. Das ist kein pauschaler Best-in-class- oder Herstellervergleich. Jedes Zielverfehlen wird im Bericht sichtbar ausgewiesen; Ergebnisse dürfen weder gemittelt noch als erfüllt dargestellt werden, wenn einzelne Auslösungen fehlen oder fehlschlagen. Alle bisherigen Ergebnisse sind **NOT RUN**.

## Abnahmekriterien und Nachweis
Belege werden in der Qualitätsplanung unter eindeutigen Beleg-IDs geführt.

### F02-AC-01 — COM-04, Offline-Fähigkeit
**Vorbedingung:** Bestätigtes Pilotgerät mit lokaler deutscher Stimme; Bluetooth und Netz aus; Gerät neu gestartet. **Handlung:** Die 20 synthetischen Pilotäußerungen auslösen. **Erwartetes Ergebnis:** Alle Äußerungen werden lokal und verständlich ausgegeben; keine Netzverbindung ist erforderlich. **Methode:** Manuelle Auslösung mit Offline-Kaltstart; zusätzlich bei erreichbarem Netz relevante Verbindungsversuche des Sprachpfads prüfen. **Beleg:** Geräteprotokoll, Netzprotokoll und Prüfprotokoll mit 20 Datensätzen.

### F02-AC-02 — COM-04, Sprachstart
**Vorbedingung:** Gleicher Offline-Zustand wie F02-AC-01. **Handlung:** Für jede der 20 Äußerungen den lokalen Sprachbeginn messen. **Erwartetes Ergebnis:** p95 höchstens 800 ms; fehlende oder fehlgeschlagene Ausgaben werden einzeln ausgewiesen und nicht ausgeblendet. **Methode:** Wiederholte lokale Zeitmessung auf dem Pilotgerät. **Beleg:** Rohdaten, Auswertungstabelle und Prüfbericht. **Status:** NOT RUN.

### F02-AC-03 — COM-04, fehlende Stimme
**Vorbedingung:** Pilotgerät ohne funktionierende lokale Audio-Lösung. **Handlung:** Eine Basisäußerung auswählen und auslösen. **Erwartetes Ergebnis:** Ein klarer sichtbarer Hinweis erscheint; die Kommunikationstafel bleibt bedienbar; die Audio-Pilotfreigabe ist nicht möglich; kein Online-Ersatz wird verwendet. **Methode:** Sichtprüfung und Netzüberwachung. **Beleg:** Bildschirmaufnahme, Zustandsprotokoll und Netzprotokoll.

### F02-AC-04 — COM-04, deaktivierte Stimme
**Vorbedingung:** Lokale Stimme vorhanden, jedoch deaktiviert; Netz aus. **Handlung:** Auslösung versuchen und den Zustand beobachten. **Erwartetes Ergebnis:** Der Hinweis „Offline-Sprache ist deaktiviert“ ist sichtbar; die Tafel bleibt bedienbar; es erfolgt weder Sprachausgabe noch Netzzugriff. **Methode:** Manuelle Prüfung mit Netzüberwachung. **Beleg:** Bildschirmaufnahme und Netzprotokoll.

### F02-AC-05 — COM-04, Recovery
**Vorbedingung:** Sprachausgabe löst während einer Äußerung einen Fehler aus. **Handlung:** Auslösung wiederholen, anschließend die Stimme deaktivieren und erneut auslösen. **Erwartetes Ergebnis:** Der sichtbare Text bleibt erhalten; erneute Ausgabe versucht nur die lokale Stimme; nach Deaktivierung erscheint der spezifische Hinweis, ohne Netzzugriff oder Tafelblockade. **Methode:** Fehlerinjektion und Sichtprüfung. **Beleg:** Fehlerprotokoll, Bildschirmaufnahmen und Netzprotokoll.

## Offene Entwurfsentscheidungen
- Zulässige lokale Stimmen, Geräteprofile und Erkennungslogik.
- Verfahren zur Sprachstartmessung auf den bestätigten Geräten.
- Sichtbare Gestaltung und Bedienung des Fallbacks.
- Umgang mit Geräten ohne verwertbare Offline-Sprache im Pilot.
- Grenzen der lokalen Stimmeninstallation sowie die Prüfung von Herkunft, Nutzungsrechten und möglichem Netzverhalten.
