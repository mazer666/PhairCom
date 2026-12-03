# Orchestrierung mit MCode und GitHub
[Projektplan mit Startpaketen und Abhängigkeiten](https://github.com/mazer666/PhairCom/issues/3).

Die Projektkoordination wählt und startet MiniMax-Aufträge im Browser oder mit `mcode`, wenn die jeweilige Umgebung dafür eingerichtet ist. GitHub-Issue und aktueller `main` sind der gemeinsame Arbeitsstand. Direkt auf `main` liefern, keine neuen Arbeitsbranches oder PRs. Unabhängige Prüfung und Freigabe bleiben bestehen.

1. **Auftrag:** Genau ein Issue mit Ziel, Abhängigkeiten, Dateibesitz, Nicht-Umfang und Abnahmekriterien. Stand des Basis-Commits festhalten. Vor Freigabe nur ausdrücklich erlaubte Doku- oder Prüfplanung, kein Produktcode.
2. **Arbeit:** Widersprüche, blockierte Entscheidungen und echten Prüfstatus dokumentieren. Phasen und Dateien zwischen Laufaufträgen trennen. Im Zweifel liegt nur ein Auftrag gleichzeitig am selben Dateipfad.
3. **Lieferung:** Vor Schreiben aktuellen `main` frisch prüfen und relevante Checks ausführen. Kleine, nachvollziehbare Commits mit `Refs #<Issue>`. Bei konkurrierenden Änderungen neu abgleichen, keine Force-Pushes und keine Umgehung von Schutzregeln.
4. **Übergabe:** Commit-Link, betroffene Requirement-IDs, verifizierte Prüfungen und `NOT RUN` mit Grund nennen. Commit ist keine Abnahme; das Issue bleibt bis zur unabhängigen Prüfung offen.
5. **Review:** Diff und Nachweise gegen Issue prüfen; Ergebnis «angenommen», «konkrete Nacharbeit» oder «blockiert». Gerätetests dort prüfen, wo die Hardware vorhanden ist. Keine Releases oder Pilotfreigaben ohne Entscheidung.

Starttext:
> Bearbeite genau das verlinkte PhairCom-Issue. Lies AGENTS.md. Verifiziere Abhängigkeiten, Dateibesitz und aktuellen main-Stand. Liefere den geprüften, klar begrenzten Commit direkt auf main; keine Arbeitsbranches, PRs, Force-Pushes, Tags oder Releases. Liefere Commit-Link und Nachweise. Halte an, wenn Freigaben, Rechte oder benötigte Tests fehlen.

Nur einen bereits autorisierten, für PhairCom vorgesehenen GitHub-Zugang benutzen. Keine fremden Zugangsdaten aus Chats, anderen Projekten oder Protokollen übernehmen. Die Überwachung liest neue Commits und meldet verifizierte Abnahmeempfehlungen, konkrete Nacharbeit oder Blocker privat. Sie startet keine Agents und ändert weder Repo noch Auslieferung.
