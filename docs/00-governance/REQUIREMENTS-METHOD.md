# Requirements-Methode
Die [Produktanforderungen](../01-product/PRODUCT-REQUIREMENTS.md) sind die normative Textquelle. Bestehende IDs bleiben unverändert. Domänen: COM (Kommunikation), EDU (Vorbereitung und Vorlagen), SYM (Symbole), ACC (Zugang), LOC (lokale Daten), INT (Austausch), GEN (kontextübergreifende Nutzung), PLT (Plattformen und Auslieferung). IDs nie neu verwenden oder still umdeuten. Bei Aufspaltung alte ID mit Nachfolgern dokumentieren.

Neue Anforderungen einzeln und beobachtbar schreiben. Pro ID: Priorität, ein Feature, Meilenstein, Verifikation, Status und Beleg. MUST blockiert den beanspruchten Meilenstein; SHOULD und COULD ausdrücklich kennzeichnen. Von Entwurf über freigegeben und implementiert zu verifiziert: nur beobachtete Nachweise rechtfertigen den letzten Status.

Pflege die Zuordnung in [requirements-metadata.json](../01-product/requirements-metadata.json). Generiere Index und Matrix mit `python3 scripts/generate_requirement_views.py`. Feature-Spezifikationen referenzieren IDs, übernehmen aber keine zweite normative Definition. Tests referenzieren die IDs; bei Abnahme dokumentiere Gerät, Version, Bedingungen und Ergebnis.
