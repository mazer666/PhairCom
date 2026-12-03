# Start für Beitragende
1. [README](../../README.md), [AGENTS.md](../../AGENTS.md), [WHERE_TO_CHANGE](../../WHERE_TO_CHANGE.md) und das GitHub-Issue lesen.
2. Issue-Abhängigkeiten prüfen, vom aktuellen `main` ausgehen und Dateibesitz nennen.
3. Für Doku-Prüfung genügt Python 3.11+: `python3 scripts/generate_requirement_views.py --check` und `python3 -m unittest discover -s tests -v`.
4. Beim Ändern der Requirement-Quelle Ansichten ohne `--check` neu erzeugen; nicht händisch korrigieren.
5. Nach Prüfung direkt nach `main` übernehmen, Commit mit `Refs #<Issue>` kennzeichnen und tatsächliche Prüfungen dokumentieren. Keine neuen Branches, keine PR-Pflicht und keine Force-Pushes.

Es gibt noch keinen App-Build. Plattform-, Build- und Zielgerätedetails ergänzt M0 nach Entscheidung.
