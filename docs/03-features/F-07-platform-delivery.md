# F-07 · Plattformen und Auslieferung
Status: Ziel festgelegt; Plattform- und Toolchainwahl offen. Anforderungen: PLT-01, PLT-02. [Planungsissue #16](https://github.com/mazer666/PhairCom/issues/16).

| Ziel | Ausgabe und Vorbereitung vor Freigabe |
| --- | --- |
| macOS | Installierbare Desktop-App; unterstützte OS-/Hardwareprofile und Auslieferungsweg dokumentieren. |
| Windows | Installierbare Desktop-App; unterstützte Versionen, Datei-/Druckintegration und Zugangswege prüfen. |
| Linux | Installierbare Desktop-App; unterstützte Distributionen und Paketwege klar ausweisen. |
| Android | Installierbare Touch-App; Sprach- und Speicherpfad auf realen Geräten prüfen. |
| iOS/iPadOS | Installierbare Touch-App; Smartphone/Tablet, Bedienhilfen und Sprache im freigegebenen Profil prüfen. |
| Browser | Direkt per URL und ohne Installations- oder Kontozwang; unterstützte Browser, Offline-Vorbereitung und Speichergrenzen klar ausweisen. |

## Gemeinsames Produkterlebnis
Tafeln und Feldpositionen bleiben verlässlich über Bildschirmgrößen und Geräte hinweg. UI passt sich an Touch, Tastatur und Screenreader an, ohne Kernfelder still umzusortieren. Ausdrücklicher Export und Wiederherstellung zwischen unterstützten Zielen, keine verpflichtende Cloud. Die Web-Version lädt die Anwendung anfangs über das Netz; offline verwendbare Assets und Daten werden lokal vorbereitet. Privater Modus, Bereinigung oder knapper Speicher können lokale Browserdaten begrenzen. Vor dem Einsatz sichtbar informieren und lokales Backup anbieten. Bei nicht verfügbarer lokaler Stimme kein Cloud-Fallback; Warnhinweis und manuelle Kommunikation bleiben möglich.

## Abnahme vor Auslieferung
Je Ziel und freigegebenem Profil: Installation bzw. Web-Einstieg, Neustart, stabile Tafel, lokales Audio oder dokumentierter Status, Backup/Restore, Bedienhilfen und Ausgabe prüfen. Wo volle Offline-Kommunikation mit Stimme zugesagt wird, blockiert ein negativer Gerätetest die Freigabe. Unterbrochenes Update und fehlende Berechtigung als Negativfälle; bestehende Nutzerdaten schützen. Releasekanal, Vertriebsbedingungen und Signierung je Ziel separat prüfen. Pilotplattformen und Reihenfolge erst nach der Machbarkeitsprüfung auswählen; kein Framework und kein gleichzeitiger Start aller Plattformen beschlossen.
