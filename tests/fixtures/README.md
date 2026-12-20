# Fixtures of the exchange

The files in this folder are packages that the application itself has
written. They were created with the code of the application, not by hand,
so that the format of the fixture is the format of the application.

```
cd app
npx tsc -p tsconfig.json
node --input-type=module -e "
import { exportBoard, serializePackage } from './dist/src/exchange/format.js';
import { createPilotBoard, createPilotChoiceBoard } from './dist/src/core/seed.js';
import { writeFileSync } from 'node:fs';
writeFileSync('../tests/fixtures/board-native.json', serializePackage(exportBoard(createPilotBoard())) + '\n');
writeFileSync('../tests/fixtures/board-choice-native.json', serializePackage(exportBoard(createPilotChoiceBoard())) + '\n');
"

```
cd app
npx tsc -p tsconfig.json
node --input-type=module -e "
import { exportRoutine, serializePackage } from './dist/src/exchange/format.js';
import { createStarterRoutines } from './dist/src/core/seed-build.js';
import { writeFileSync } from 'node:fs';
writeFileSync('../tests/fixtures/routine-native.json', serializePackage(exportRoutine(createStarterRoutines('de-AT')[0])) + '\n');
"
```

| File | Board | Purpose |
| --- | --- | --- |
| `board-native.json` | `board.pilot.start` | the board with 16 cells, labels, speech texts, symbol references and positions |
| `board-choice-native.json` | `board.pilot.auswahl` | the board with cells that open another board (navigation) |
| `routine-native.json` | `routine.morgen` | the routine with its four steps and its state (`active`), so that the round trip of the state can be proven (EDU-04) |

The normative source of the format is `app/src/exchange/format.ts` and
`app/src/exchange/validate.ts`; the test checks the envelope of the
fixture against the constants of `app/src/core/types.ts`.

The content is synthetic seed content of the pilot. It holds no names, no
school terms and no personal data.
