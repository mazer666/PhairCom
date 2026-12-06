/**
 * Bootstrap of the PhairCom M1 browser application.
 *
 * The application owns no domain logic: it wires the domain, the local data
 * layer and the browser adapters together and renders the result (ADR
 * M1-STACK).
 *
 * The three parts of the interface live in `ui/board-workspace.ts`,
 * `ui/prepare-workspace.ts` and `ui/file-transfer-view.ts`. The wiring
 * of the application lives in `wiring/`, so this file stays the place
 * where the program starts.
 */

import { startApplication } from "./wiring/start.js";

startApplication();
