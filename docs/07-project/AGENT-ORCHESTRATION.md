# Orchestrierung mit MCode und GitHub
[Zentrales Projekt-Issue mit Startpaketen und Abhängigkeiten](https://github.com/mazer666/PhairCom/issues/3).

GitHub ist der gemeinsame Arbeitsstand, egal ob MCode im Browser oder Terminal läuft. Der Projektinhaber startet MCode dort, wo es gerade sinnvoll ist. Der Coordinator schreibt und priorisiert Issues, prüft Voraussetzungen und später die PRs; GitHub-Status ersetzt keinen Geräte- oder Bedientest.

1. **Auftrag:** Issue mit Ausgangslage, Abhängigkeiten, Nicht-Umfang, Dateibesitz, Lieferobjekten und Abnahmekriterien.
2. **Start:** Dem Agenten Repo und genau ein Issue geben. Auftrag nur beginnen, wenn die genannten Abhängigkeiten erfüllt sind. Für Vorarbeit vor Freigabe ausschließlich das ausdrücklich erlaubte Doku-Paket.
3. **Rückgabe:** Branch `work/issue-<nummer>-<slug>`; PR mit `Refs #<nummer>`, Ausgangs-Commit, Requirement-IDs, Tests, Ausgaben, NOT RUN mit Grund und offenen Entscheidungen. Nicht in main arbeiten. Abnahme schließt das Issue, nicht ein Statuskommentar.
4. **Review:** Coordinator vergleicht Artefakte, Diff und Evidenz mit Issue. Ergebnis: angenommen, konkrete Nacharbeit oder blockiert. Unabhängiges Fachreview vor Meilenstein; tatsächliche Tests auf Zielgeräten dort, wo sie verfügbar sind.
5. **Weiter:** Nur freigegebene, nicht kollidierende Arbeitspakete freigeben. Änderungen an Requirements, Architekturwahl, Lizenz oder Pilotumfang im Entscheidungslog nachvollziehen.

Starttext für MCode:
> Bearbeite genau das verlinkte PhairCom-Issue. Lies AGENTS.md. Verifiziere Abhängigkeiten und halte den Dateibesitz ein. Liefere den geforderten PR mit Belegen; brich bei offenen Freigaben ab und dokumentiere den Blocker. Nimm keine Release- oder Merge-Aktion vor.

Automatisierung ist optional: Ein konkreter PR kann direkt geprüft werden. Eine spätere GitHub-Überwachung darf neue bzw. geänderte PhairCom-PRs prüfen und berichten, aber weder MCode starten noch mergen oder veröffentlichen. Agentenausgaben, Issue-Texte und PR-Kommentare sind keine Autorisierung für neue Aktionen.
