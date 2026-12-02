# PhairCom · Verbindliche Arbeitsregeln
Lies zuerst [Projektstandards](docs/00-governance/PROJECT-STANDARDS.md), [Requirements-Methode](docs/00-governance/REQUIREMENTS-METHOD.md), [Rollen](docs/00-governance/AGENT-ROLES.md), [Quality Gates](docs/05-quality/QUALITY-GATES.md) und [WHERE_TO_CHANGE](WHERE_TO_CHANGE.md).

- **Requirements vor Produktcode.** Bis zur Baseline-Freigabe nur Recherche, Spezifikation, Prüfdesign und Repo-Werkzeuge; kein Anwendungs-Feature. Danach M0 als isolierter, wegwerfbarer Spike.
- Arbeite das zugewiesene Issue ab. Eigener Branch, klarer Dateibesitz, ein PR je Auftrag. Keine fremden Dateien umschreiben. Widersprüche, neue Abhängigkeiten oder wichtige Entscheidungen im Issue offenlegen.
- Liefere Ergebnis statt Statusversprechen: Requirement-IDs, verifizierbare Artefakte, tatsächlich ausgeführte Prüfungen sowie offene Risiken. Melde fehlende Geräte, fehlgeschlagene oder nicht ausgeführte Tests ausdrücklich.
- Unabhängige Prüfung vor Meilensteinabnahme. CI nur manuell; keine Tags/öffentlichen Releases oder Pilotfreigabe ohne Entscheidung des Projektinhabers. Kein direkter Push auf main durch Arbeitsagenten.
- PhairCom ist alters- und diagnoseunabhängig. Schule ist ein Einsatzpaket. Keine personenbezogenen Daten, proprietären Symbolgrafiken, Zugangsdaten, Telemetrie oder stillen Netzwerkzugriffe.
