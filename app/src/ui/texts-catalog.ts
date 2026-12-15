/**
 * The texts of the interface, per language (LAN-01).
 *
 * The catalogue is split into one file per language, so that every file
 * stays small enough to be reviewed line by line. The names of the
 * catalogues stay the same, so that the resolver of "texts.ts" does not
 * change.
 *
 * The German text (de-AT) is the primary one and the fallback, so a
 * language without a catalogue never shows an empty label (F-03).
 *
 * The catalogue is plain data: no runtime dependency, no network, no DOM.
 */

export { DE_AT } from "./texts-catalog-de.js";
export { EN } from "./texts-catalog-en.js";
export { ES } from "./texts-catalog-es.js";
export { FR } from "./texts-catalog-fr.js";
export { IT } from "./texts-catalog-it.js";
