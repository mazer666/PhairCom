# F-05 · Lokale Daten und Backup

**Status:** Entwurf v0.2, nicht freigegeben. **Tests:** NOT RUN. **Rolle:** Plattform und QA. **Meilenstein:** M1. **ID:** LOC-01.

## Zweck und Nicht-Umfang

F05 beschreibt lokale Datenhaltung, Wiederherstellung, explizites Backup und die Abgrenzung von Profil-, Schreib- und Netzverhalten. Nicht-Umfang sind Cloud-Synchronisation, Telemetrie, Werbung, Konten sowie eine allgemeine Aussage über die Sicherheit des Geräts. Das Sicherheitsmodell ist vor Produktfreigabe separat zu bewerten.

## Verhalten und technische Grenzen

Es sind kein Konto, keine Werbung, keine Telemetrie und keine Cloud-Synchronisation zulässig. Tafeln und Einstellungen bleiben lokal. Backup und Wiederherstellung funktionieren auch im Offline-Betrieb und müssen ausdrücklich vom Benutzer angestoßen werden. Laufende Äußerungen und der Verlauf ausgelöster Aussagen werden nicht in Backups gespeichert; in der Tafel hinterlegte Sprechtexte bleiben als Konfiguration erhalten.

Der Verlust von Browser-Profildaten wird getrennt vom Abbruch eines App-Schreibvorgangs geprüft. Netzwerkversuche werden zusätzlich mit erreichbarem Netz instrumentiert, damit fehlendes Netz und vorhandene Netzverbindung unterschieden werden können.

## Performance

Ein belastbarer Zielwert ist erst nach Festlegung von Datenmenge, Gerät und Messpunkt möglich. Offen sind Messpunkte für lokale Tafeloperationen, Abschluss des Backups und Wiederherstellung. Die Abnahme dokumentiert Messwerte ohne frei erfundene Schwellen.

## Bedienung, Fehler und Wiederherstellung

Ein abgebrochener App-Schreibvorgang muss entweder den vorherigen gültigen Stand erhalten oder einen eindeutig erkennbaren Wiederherstellungsstand anbieten. Fehlschläge dürfen keine bestehende Tafel still überschreiben. Ein Profilverlust und ein Schreibabbruch werden getrennt protokolliert.

Ein Backup enthält Tafeln und Einstellungen, aber keine laufende Äußerung und keine Historie. Cache, bestätigte Daten und vom Nutzer exportierte Backups sind getrennt. Die Wiederherstellung auf einer zweiten Installation muss den Nutzer über den vollständigen Umfang des Backups informieren. Bei einem fehlgeschlagenen Import bleibt der vorhandene Zustand unverändert.

## Datenschutz, Rechte und Austausch

Der Datenfluss ist lokal. Ausgehender Netzwerkverkehr wird an Voice- und Exportpfaden geprüft und darf weder für Kommunikation noch für Telemetrie auftreten. Ein gewählter System-Dateidialog oder Druckpfad ist eine eigene Vertrauensgrenze und kein stiller App-Upload. Es werden keine Inhalte an Dritte übertragen. Rechte an exportierten Dateien und lokale Schutzmechanismen folgen den separaten Datenschutz- und Sicherheitsentscheidungen.

## Abnahme

Alle Testfälle sind NOT RUN. Die Abnahme trennt Profilverlust, App-Schreibabbruch, Offline- und Online-Netzbeobachtung sowie den Ausschluss gesprochener Aussagen aus Backups.

### F05-AC-01 · LOC-01

- Vorbedingung: Eine Tafel mit nachvollziehbarem Stand ist lokal gespeichert; eine zweite Installation und ein offlinefähiger Exportpfad stehen bereit.
- Handlung: Die App wird im Flugmodus neu gestartet, die Tafel geöffnet und bearbeitet. Anschließend wird ein explizites Backup erstellt und auf der zweiten Installation importiert.
- Erwartung: Kein Konto, keine Werbung und keine Cloud-Synchronisation sind erforderlich; die bearbeitete Tafel bleibt lokal verfügbar und das Backup stellt ihren Stand auf der zweiten Installation wieder her.
- Methode/Zielprofil: Funktionaler Abnahmetest im Flugmodus mit App- und Geräteneustart und separater Zweitinstallation.
- Evidenz: Installations- und Netzprotokoll, vor und nach dem Neustart erstellte Tafelstände, Backupdatei und Wiederherstellungsprotokoll.

### F05-AC-02 · LOC-01

- Vorbedingung: Getrennte Testszenarien für gelöschte Browser-Profildaten und einen kontrolliert abgebrochenen App-Schreibvorgang stehen bereit.
- Handlung: Im ersten Szenario werden Profildaten entfernt und aus einem vorher ausdrücklich außerhalb des Browserprofils gespeicherten Testbackup wiederhergestellt. Im zweiten Szenario wird der Schreibvorgang an einer kontrollierten Stelle abgebrochen und der zuletzt gültige Zustand geöffnet.
- Erwartung: Ohne externes Backup wird keine Wiederherstellung eines gelöschten Browserprofils versprochen. Mit vorhandenem Backup ist der Stand wiederherstellbar. Beim Schreibabbruch ist die letzte bestätigte Tafel unverändert abrufbar.
- Methode/Zielprofil: Reproduzierbarer Fehler- und Wiederherstellungstest ohne erfundene Fehlerfrequenz.
- Evidenz: Getrennte Testprotokolle, Zustandsprotokolle vor und nach Abbruch sowie Fehler- und Wiederherstellungsanzeigen.

### F05-AC-03 · LOC-01

- Vorbedingung: Voice- und Exportpfade sind für Netzwerkbeobachtung vorbereitet; ein Gerät mit erreichbarem Netz steht zusätzlich zum Offline-Test bereit.
- Handlung: Zuerst wird mit erreichbarem Netzwerk versucht, die Abläufe auszuführen und alle Netzversuche zu erfassen. Danach wird derselbe Ablauf ohne Netz ausgeführt.
- Erwartung: Im Offline-Test findet kein ausgehender Netzwerkversuch statt; bei erreichbarem Netz gibt es aus diesen App-Pfaden keine ausgehenden Verbindungen; nicht zuordenbare Beobachtungen werden vor Freigabe geklärt. Eine synthetische, nur in der Satzleiste zusammengesetzte Äußerung erscheint nicht im Backup.
- Methode/Zielprofil: Netzwerkverkehrsanalyse mit erreichbarem Netz und Wiederholung ohne Netz; die Erfassungsmethode ist vorab festzulegen.
- Evidenz: Netzprotokolle beider Läufe, Pfadzuordnung, Backupinventar und Prüfbericht zum Ausschluss gesprochener Aussagen.

## Offene Entscheidungen

- Geräteprofile, Datenmengen und Messverfahren vor einer Timing-Schwelle festlegen.
- Backup-Umfang, Konfliktverhalten und Adapter für verlässliche Schreibvorgänge nach dem Plattform-Spike festlegen.
- Fehlertexte in #15 prüfen, beispielsweise „Speichern nicht möglich. Die letzte gespeicherte Tafel bleibt verfügbar.“
