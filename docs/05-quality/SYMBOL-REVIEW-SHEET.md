# PhairCom · Symbol review sheet (Bildzeichen-Prüfbogen)

**Status:** blank form, not filled. **Test:** NOT RUN — F04-AC-01, F04-AC-02 and SYM-02 are open. **Artwork:** `art.phaircom`, version 2.0.0, licence CC BY 4.0, review status `draft`. The drawings were redrawn in the line drawing language in December 2026 (D-034); the sheet was not filled before that and is still not filled.

This sheet is the form for the moderated recognition test of the symbol artwork. It has not been filled by anyone yet. Nothing on this sheet may be read as a confirmed recognisability result: the artwork is a draft until a person has checked it and the check has been recorded (F-04, F04-AC-02).

## How the pictures are made

The picture sheet with all motifs is generated, not drawn by hand:

```
cd app
python3 scripts/build-symbol-sheet.py --out build/symbol-sheet.svg
python3 scripts/build-symbol-sheet.py --gray --out build/symbol-sheet-gray.svg
python3 scripts/build-symbol-sheet.py --gray --png --out build/symbol-sheet-gray.png
```

The script writes an A4 page with every motif in both styles: style A "ruhige Farbflächen" and style B "Strichzeichnung". The comparison of the old motifs with the new language is in [symbol-style-comparison.png](symbol-style-comparison.png); it is a record of the decision, not a result. Without `--gray` the sheet is in colour, with `--gray` the same sheet is in grayscale; `--png` writes a picture instead of an SVG. The sheets and the intermediate files (`app/build/symbol-sheet.svg`, `app/build/symbol-artwork.json`, `app/build/sheet.png`) are build artefacts of the script and are not committed; only this form belongs in the repository.

## How to fill the sheet

1. Print the colour sheet and the grayscale sheet on A4. Read the motifs at the size a person sees them on a tile, not enlarged.
2. Go through the concepts one by one. For every concept, look at style A and style B separately and write the date of the check into the matching field.
3. Look at the grayscale sheet afterwards and repeat the check. A motif that only works in colour is a finding.
4. Where two motifs can be mixed up, write the pair into the "Notes" column of both concepts and mark it in the list of confusions below.
5. Leave a field empty when nothing was checked. An empty field means "not checked", never "no problem".
6. Do not change a concept id. A revised drawing gets a new version and a new review; the id stays the same (SYM-03).

## The critical pairs

These pairs are assessed first, because a mix-up of them breaks a message:

| Pair | What to look at |
| --- | --- |
| `cross.hilfe` Hilfe vs. `cross.stopp` Stopp | Do the helping hands and the stop sign read differently without the label? |
| `cross.pause` Pause vs. `cross.fertig` Fertig | Are the two marks clearly different, also in grayscale and at tile size? |
| `situation.toilette` Toilette, place vs. action | The pilot set carries one Toilette concept. Does the drawing read as the place ("where do I go") or as the action ("what do I do")? Note the reading in the remarks. |
| `cross.ich-will` Ich will vs. `cross.ich-moechte` Ich möchte | Two wishes, two drawings. Are they distinguishable without the label? |

## The abstract concepts

The following concepts have no object to draw. Their recognition is the hardest part of the set and deserves extra time:

| Concept | Why it is hard |
| --- | --- |
| `cross.gleich` Gleich | An abstract moment, not an object |
| `situation.warten` Warten | A duration without a picture |
| `cross.weiter` Weiter | Abstract direction, easily read as something else |
| `cross.mehr-zeit` Mehr Zeit | Abstract quantity, related to `situation.warten` |
| `cross.zusammen` Zusammen | Abstract togetherness |
| `cross.weiss-nicht` Ich weiß es nicht | Abstract uncertainty, related to `cross.nicht-verstanden` |

## The check table

One row per concept of the pilot set. The fields for style A, style B and the notes are empty, because nobody has checked the artwork yet.

| Concept ID | Label (de-AT) | Style A checked (date) | Style B checked (date) | Notes |
| --- | --- | --- | --- | --- |
| `cross.ja` | Ja |  |  |  |
| `cross.nein` | Nein |  |  |  |
| `cross.danke` | Danke |  |  |  |
| `cross.bitte` | Bitte |  |  |  |
| `cross.hilfe` | Hilfe |  |  |  |
| `cross.stopp` | Stopp |  |  |  |
| `cross.pause` | Pause |  |  |  |
| `cross.fertig` | Fertig |  |  |  |
| `cross.weiter` | Weiter |  |  |  |
| `cross.spaeter` | Später |  |  |  |
| `cross.noch-einmal` | Noch einmal |  |  |  |
| `cross.ich-will` | Ich will |  |  |  |
| `cross.ich-moechte` | Ich möchte |  |  |  |
| `cross.kann-ich` | Kann ich? |  |  |  |
| `cross.nicht-verstanden` | Ich verstehe nicht |  |  |  |
| `cross.ruhe` | Ich brauche Ruhe |  |  |  |
| `cross.allein` | Allein |  |  |  |
| `cross.zusammen` | Zusammen |  |  |  |
| `cross.gut` | Das ist gut |  |  |  |
| `cross.nicht-gut` | Das gefällt mir nicht |  |  |  |
| `cross.gleich` | Gleich |  |  |  |
| `cross.weiss-nicht` | Ich weiß es nicht |  |  |  |
| `cross.mehr-zeit` | Mehr Zeit |  |  |  |
| `cross.geschafft` | Ich habe es geschafft |  |  |  |
| `situation.jause` | Jause |  |  |  |
| `situation.essen` | Essen |  |  |  |
| `situation.trinken` | Trinken |  |  |  |
| `situation.toilette` | Toilette |  |  |  |
| `situation.haende-waschen` | Hände waschen |  |  |  |
| `situation.zaehne-putzen` | Zähneputzen |  |  |  |
| `situation.schlafen` | Schlafen |  |  |  |
| `situation.spielen` | Spielen |  |  |  |
| `situation.draussen` | Draußen |  |  |  |
| `situation.bewegen` | Bewegen |  |  |  |
| `situation.warten` | Warten |  |  |  |
| `situation.aufstehen` | Aufstehen |  |  |  |
| `situation.hinlegen` | Hinlegen |  |  |  |
| `situation.waesche` | Wäsche |  |  |  |
| `situation.duschen` | Duschen |  |  |  |
| `situation.kleidung` | Kleidung |  |  |  |
| `situation.oeffnen` | Öffnen |  |  |  |
| `situation.schliessen` | Schließen |  |  |  |
| `situation.weglegen` | Weglegen |  |  |  |
| `situation.mitnehmen` | Mitnehmen |  |  |  |
| `situation.fragen` | Fragen |  |  |  |
| `situation.antworten` | Antworten |  |  |  |
| `situation.laut` | Laut |  |  |  |
| `situation.leise` | Leise |  |  |  |

## Confusions

Write every pair that was mixed up here, with the concept ids and the date.

| Pair (concept ids) | Date | What was mixed up |
| --- | --- | --- |
|  |  |  |

## Result of the review

| Field | Value |
| --- | --- |
| Checked by |  |
| Date |  |
| Concepts checked in colour |  |
| Concepts checked in grayscale |  |
| Motifs that need a revision |  |
| Revision asked for (concept ids) |  |
| Retest date |  |

## What is still open

- The sheet is not filled. The recognition test is NOT RUN (F04-AC-01, F04-AC-02, SYM-02).
- The grayscale and paper comparison of the printed sheet is NOT RUN; it needs the device path of D-009.
- The artwork stays a draft (`reviewStatus: draft`) until this sheet has been filled by a person and the confusions have been corrected and checked again.
