# F-01 · Kommunikationstafel

**Status:** Entwurf v0.2, nicht freigegeben. **Rolle:** Product/UK und Accessibility. **Meilenstein:** M1. **Anforderungen:** COM-01, COM-02, COM-03, ACC-01, GEN-02, COM-05. **Ergebnisse:** NOT RUN.

## Zweck und Grenzen
Die Kommunikationstafel bietet feste Kernpositionen, eine optionale Satzleiste, erweiterbares Vokabular sowie einen selbstverwalteten oder geschützten Editorzugang. Erfasst werden nur aktuelle Eingaben und technisch notwendige Geräteeinstellungen. Eine dauerhafte Kommunikationshistorie, Nutzungsstatistiken, personenbezogene Profile und automatisch aus Nutzung abgeleitete Anordnungen sind ausgeschlossen. Navigation und historische Nutzungsdaten werden nicht vermischt.

## Entwurf

### Tafel und Editor
Die eingesetzte Tafelfassung hält Raster, Slot-IDs und Zuordnungen stabil. Eine bewusst gespeicherte Layoutänderung erzeugt einen neuen Stand; die Vorschau verändert die aktive Tafel nicht. Kernpositionen werden beim Erweitern, Ausblenden, Neustart, Drehen oder Tafelwechsel nicht verschoben oder neu zugeordnet. Ergänzungen erhalten eigene IDs und Positionen. Änderungen an Layout oder Vokabular erfolgen ausschließlich im Editor und werden dort angezeigt.

Der Editor kennt zwei Betriebsarten:

- **Selbstverwaltet:** Tafeln, Beschriftungen, Vokabular und Layout können bearbeitet werden.
- **Geschützt:** Änderungen benötigen eine bewusste Entsperrung durch die dazu berechtigte Person. Kommunikation, Satzleiste, Rückgängig, Löschen und Wechsel zur Starttafel bleiben verfügbar.

Ein Neustart stellt den letzten bewusst gespeicherten Tafelzustand wieder her; die Satzleiste ist leer. Fehlgeschlagene Speicherung lässt die bisherige Tafel unverändert und zeigt einen verständlichen Hinweis.

### Satzleiste
Die optionale Satzleiste zeigt ausschließlich den aktuellen Entwurf. Sie bietet Sprechen, Rückgängig und Löschen. Rückgängig entfernt die zuletzt vorgenommene Eingabe aus dem aktuellen Satz, ohne eine frühere Sprechhistorie offenzulegen. Eine absichtliche erneute Aktivierung desselben Felds bleibt möglich. Fokus, Auswahl und ausgelöste Aktion werden nicht gleichgesetzt.

### Zustände
- **Bereit:** Kernfelder erreichbar, Satzleiste leer oder mit aktuellem Entwurf.
- **Bearbeitung:** Sichtbarer Fokus; Eingaben werden eindeutig angekündigt.
- **Rückmeldung:** Sprechstatus, Fehler oder Speicherhinweis werden sichtbar und für Screenreader verfügbar gemacht.
- **Geschützt:** Bearbeitung gesperrt, Kommunikation weiterhin nutzbar.
- **Fehlerzustand:** Letzte gültige Tafel bleibt bedienbar.

## Synthetische Fixtures
Mindestens drei Tafeln enthalten jeweils Nein, Stopp, Hilfe und Pause. Zusätzliche Tafeln enthalten je mindestens eine Ablehnung, Frage, einen Kommentar, einen Wunsch und eine Korrektur sowie eine Untertafel. Für Erweiterungsprüfungen werden synthetische Slot-IDs wie `K-01` bis `K-04`, `E-01` bis `E-05` und `U-01` verwendet. Alle Beschriftungen und Audiodateien sind frei erfunden und enthalten keine personenbezogenen Daten.

## Fehlertexte und Recovery
- **Speichern fehlgeschlagen:** „Änderungen konnten nicht gespeichert werden. Die vorherige Tafel ist weiterhin verfügbar. Bitte erneut versuchen.“
- **Layout nicht möglich:** „Die neue Position passt nicht in das Raster. Die bestehende Anordnung bleibt erhalten.“
- **Schutz verhindert Änderung:** „Der Editor ist geschützt. Kommunikation bleibt verfügbar.“

**Positive Recovery:** Nach einem fehlgeschlagenen Speichern wird erneut gespeichert oder die Änderung verworfen; die Kommunikationstafel bleibt jederzeit bedienbar. **Negative Recovery:** Ein ungültiger Layoutversuch erzeugt weder eine Umordnung noch eine stille Verwerfung der Änderung; der konkrete Fehler wird angezeigt.

## Accessibility, Datenschutz und Interoperabilität
Alle Hauptziele sind mindestens 44 × 44 CSS-Pixel groß, per Touch, Tastatur und Screenreader bedienbar und besitzen sichtbaren Fokus sowie verständliche Namen. Farbe ist nie die einzige Bedeutung. Erzwungene Animationen und zeitbasierte Interaktionen werden vermieden. Ziel ist WCAG 2.2 AA; ein Prüfsiegel wird nicht behauptet. Tafel- und Slot-Daten werden lokal und in einem dokumentierten, versionierten Schema gehalten, damit Austausch und spätere Migration prüfbar bleiben. Exporte enthalten weder Sprechhistorie noch verborgene Nutzungsdaten.

## Performance-Messpunkt
Beim Öffnen einer Tafel sowie bei erfolgreicher Aktivierung eines Felds werden Dauer bis zur sichtbaren Reaktion sowie beim Sprechen zusätzlich die Dauer bis zum lokalen Sprachstart erfasst. Auswertung: Median und p95 je Pilotgerät; zusätzlich Anzahl erkannter Fokusverluste. Messungen erfolgen mit synthetischen Fixtures ohne personenbezogene Daten. Die Vorschläge für sichtbare Rückmeldung und Kaltstart stehen im [Best-in-Class-Profil](../05-quality/BEST-IN-CLASS-SPECIFICATION.md); Schwellen und Geräte sind in #6 zu bestätigen.

## Abnahmekriterien und Nachweis
Alle Ergebnisse sind bis zur Nutzung realer App- und Geräteversionen **NOT RUN**. Belege werden in der Qualitätsplanung unter eindeutigen Beleg-IDs geführt.

### F01-AC-01 — COM-01
**Vorbedingung:** Drei synthetische Pilottafeln. **Handlung:** Jede Tafel öffnen, alle vier Basisäußerungen per Touch, Tastatur und Screenreader prüfen. **Erwartetes Ergebnis:** Jede Äußerung ist erreichbar und ohne Rückkehr in den Editor auslösbar; kein Plan oder Dialog überlagert die Tafel. **Methode:** Manuelle Prüfung. **Beleg:** Prüfprotokoll und Bildschirmaufnahme pro Tafel.

### F01-AC-02 — COM-02
**Vorbedingung:** Tafel mit Kern- und Erweiterungszellen. **Handlung:** Eine Zelle ausblenden, App neu starten, Display drehen und Tafeln wechseln. **Erwartetes Ergebnis:** Rasterpositionen, Slot-IDs und Zuordnungen bleiben unverändert; es findet kein automatisches Nachrücken oder häufigkeitsbasiertes Sortieren statt. **Methode:** Vorher-/Nachher-Vergleich. **Beleg:** Raster-Snapshots und Zustandsprotokoll.

### F01-AC-03 — COM-03
**Vorbedingung:** Optionale Satzleiste. **Handlung:** „Ich möchte“ und „Pause“ zusammenstellen, die letzte Eingabe rückgängig machen, erneut ergänzen und ausgeben, danach bewusst ein zweites Mal sprechen, die Leiste löschen und neu starten. **Erwartetes Ergebnis:** Rückgängig entfernt genau den letzten Baustein; Sprechen kann absichtlich wiederholt werden. Löschen und Neustart lassen die Leiste leer; keine Äußerung taucht in Backup oder Diagnoseexport auf. **Methode:** Manuelle Abfolge mit Tastatur und Screenreader. **Beleg:** Synthetische Zustandsaufnahmen und Bedienprotokoll.

### F01-AC-04 — ACC-01
**Vorbedingung:** Haupttafel auf bestätigten Pilotgerät- und Desktop-Versionen. **Handlung:** Hauptwege mit Touch, Tastatur und Screenreader ausführen. **Erwartetes Ergebnis:** Ziele ab 44 × 44 CSS-Pixeln, sichtbarer Fokus, benannte Bedienelemente, keine alleinige Farbcodierung, keine erzwungenen Animationen, keine Fokusfalle und keine Auslösung allein durch Fokussieren. **Methode:** Automatisierte Prüfung plus manuelle Prüfung. **Beleg:** Prüfbericht, Screenreader-Protokoll und Videobeleg.

### F01-AC-05 — GEN-02
**Vorbedingung:** Dieselbe Installation in selbstverwalteter und geschützter Konfiguration. **Handlung:** Editor bearbeiten beziehungsweise Änderungen versuchen, Kommunikation auslösen und zur Starttafel wechseln. **Erwartetes Ergebnis:** Selbstverwaltung ist möglich; Schutz verhindert versehentliche Änderungen, aber weder Kommunikation noch Wechsel zur Starttafel. **Methode:** Vergleich beider Konfigurationen. **Beleg:** Konfigurations- und Bedienprotokoll.

### F01-AC-06 — COM-05
**Vorbedingung:** Synthetische Tafel mit den fünf Absichten und Untertafel. **Handlung:** Je Absicht eine Äußerung ausführen, Untertafel öffnen und Wörter ergänzen. **Erwartetes Ergebnis:** Vorher und nachher sind Slot-IDs und Positionen der Kernfelder identisch. **Methode:** Struktureller Vorher-/Nachher-Vergleich. **Beleg:** Tabellenexport beider Zustände.

### F01-AC-07 — COM-01/02 und GEN-02, fehlgeschlagene Änderung
**Vorbedingung:** Eine gültige aktive Tafel und ein separater Entwurf. **Handlung:** Ungültigen Slot wählen, danach einen Schreibfehler bei einer gültigen Änderung simulieren und zur Kommunikation zurückkehren. **Erwartetes Ergebnis:** Verständlicher Hinweis ohne Sperre der Kommunikation; alte Tafel und vier Kernaussagen bleiben verfügbar, die alte Slot-Zuordnung ist unverändert. **Methode:** Fehlerinjektion und erneutes Öffnen auf einem Pilotprofil. **Beleg:** Vorher-/Nachher-Slotliste und Fehlerprotokoll.

## Offene Entwurfsentscheidungen
- Standardschema und Versionierung für Tafel- und Slot-Daten.
- Freigabeform und Schutzmechanismus im begleiteten Einsatz.
- Konkrete Messschwellen nach Bestätigung der Zielgeräte.
- Umgang mit zusätzlichen Tafelgruppen und begrenztem Anzeigeraum.
- Sicherheits- und Datenschutzprüfung der lokalen Persistenz.
