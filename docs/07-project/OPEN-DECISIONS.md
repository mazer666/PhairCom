# Offene Entscheidungen vor Baseline-Freigabe

Status: Entscheidungsvorbereitung, nichts freigegeben. Bezug: [M0A-Review](../05-quality/reviews/M0A-BASELINE-REVIEW.md) und [#6](https://github.com/mazer666/PhairCom/issues/6). Bewerteter Quellstand: `1b73715fba995865f3926a831282e45b757ecd1d`.

## Zuerst durch Projektarbeit klären

1. **Design-Nachweis:** Die vier Pflichtabläufe müssen als echter Klickpfad vorliegen, inkl. schmalem Handy und Tablet-Varianten. Figma ist kein Pflichtzugang für die Abnahme; eine separat geprüfte, zugängliche Design-Demo ist zulässig. Keine nachgebaute Ausgabe als Nachweis realer Audio-, Druck- oder Assistenztechnologie ausgeben. Empfehlung: Leinen & Petrol als ruhige Standardrichtung, Graphit & Kobalt als Vergleich.
2. **Plattform-Prüffälle:** PLT-01/02 in F-07 je mit stabilen Test-IDs, Vorbedingungen, positiven und negativen Ergebnissen verknüpfen. Empfohlener Spike: echtes Android-Gerät, Apple-Silicon-Mac als installierbare App und Chrome als getrennter URL-Lauf; Geräte, OS, Screenreader, Stimme und Druckmöglichkeiten bestätigen, vorerst keine Plattform als bestanden führen. Windows/Linux/iOS/iPadOS zusätzlich in der Freigabematrix; keine OS-Mindestversion erfinden.
3. **Zuverlässigkeit und Datenschutz:** REL-03–08 und NT-01–08 als Vorschläge/Testfälle behandeln. Vor dem Approval dokumentiert entscheiden, welche Präzisierungen in bestehende Anforderungen/Abnahmen eingehen, wo tatsächlich eine neue normative Regel nötig wäre. In jedem Fall absichtliche Wiederholung, Erhalt gespeicherter Tafeln, Browserprofilverlust mit externem Backup und keine Aussprache-Historie getrennt behandeln. Konfliktumfang bei erneuten Importen, konkretes Paketlimit und Ressourcenlizenz (Bild/Schrift/Stimme/Daten) vor Implementierung bestimmen oder als bewusst nachgelagertes Gate beschließen.

## Danach ausdrücklich entscheiden

| Entscheidung | Empfehlung | Nicht zugleich freigegeben |
| --- | --- | --- |
| D-01 · Visuelle Richtung | Leinen & Petrol nach Sichtung der vollständigen Klickdemo; alternative Richtung als Referenz. | Keine Behauptung zur realen Barrierefreiheit. |
| D-02 · Messgrenzen | 1 Aktivierung auf Haupttafel / ≤2 aus vorbereiteten Untertafeln als Ziel; sichtbare Reaktion p95 ≤100 ms, bedienbarer vorbereiteter Kaltstart p95 ≤2 s als profilbezogene Ziele. COM-04 p95 ≤800 ms ist bereits MUSS im Entwurf. Das interne 20-%-Ziel ist ein Vergleichsziel, keine Marketingaussage. | Keine Ausschlussregeln, Geräteprofile oder Zeiten als bereits gemessen behandeln. Kritische Fehler blockieren unabhängig von gemessenen Zeiten. |
| D-03 · M0B-Start | Nach Behebung der Review-Blocker die Baseline für einen isolierten 4×4-Technik-Spike freigeben. | Keine Architektur-, Produkt-, Store- oder Pilotfreigabe. |

Geräte- und Personendaten nur mit der nötigen Granularität erheben. Öffentlich Testprofil und synthetische Belege, keine personenbezogenen Beispiele.
