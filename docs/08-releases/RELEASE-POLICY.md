# Release-Policy
Kein öffentliches Release, kein Tag und keine Pilotfreigabe ohne Owner-Entscheidung. Prüfe MUST- und Sicherheitsblocker, Lizenztexte je Artefakt, Hashes/Provenienz, getestete Plattformen und Wiederherstellbarkeit. Dokumentiere nicht unterstützte Geräte ehrlich. CI nur als manuell ausgelöste Prüfung; kein Deploy und kein Release-Token in Doku-Checks. Ein öffentliches Repo ist kein App-Release.

App und Web-Version werden getrennt qualifiziert. Der F-07-Nachweis umfasst Paket- und Installationsweg, Wiederanlauf, Datenmigration und die freigegebenen Betriebssystem-/Browserprofile. Fehlende Plattformnachweise nicht auf andere Builds übertragen.
