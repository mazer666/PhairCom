/**
 * The user visible texts of the storage (LOC-03).
 *
 * The texts live in one place, so the reason and the next step of a
 * condition cannot drift apart. They are German, because the default
 * locale of the pilot is de-AT.
 */

/** The state could not be stored, because the data is incomplete. */
export const REASON_INVALID_STATE =
  "Speichern nicht möglich: Die übergebenen Daten sind unvollständig. Es wurde nichts verändert.";

/** The state could not be stored, because the device has no space left. */
export const REASON_STORAGE_FULL =
  "Speichern nicht möglich: Der Speicher des Geräts ist voll. Die letzte gespeicherte Tafel bleibt verfügbar.";

/** The state could not be stored, because the local store reported an error. */
export const REASON_WRITE_FAILED =
  "Speichern nicht möglich: Der lokale Speicher meldet einen Fehler. Die letzte gespeicherte Tafel bleibt verfügbar.";

/** The next step that frees space again. */
export const NEXT_STEP_STORAGE =
  "Speicher freigeben: eine Tafel löschen oder ein Gerät mit mehr Speicher verwenden, dann erneut speichern.";

/** The stored data comes from a newer version and was not read (REL-07). */
export const REASON_NEWER_STATE =
  "Die gespeicherten Daten stammen aus einer neueren Version. Sie wurden nicht gelesen und nicht verändert.";

/** The next step for a payload of a newer version (REL-07). */
export const NEXT_STEP_NEWER_STATE =
  "Rohdaten in den Einstellungen sichern, dann die Installation zurücksetzen und die Seite neu laden.";

/**
 * A write would overwrite newer data of the device (LOC-03).
 *
 * The data layer names the condition; the interface shows the decision with
 * the texts of its catalogue.
 */
export const REASON_STALE_WRITE =
  "Speichern nicht möglich: Auf dem Gerät sind neuere Daten. Es wurde nichts überschrieben.";

/** The next step after a refused write (LOC-03). */
export const NEXT_STEP_CONFLICT =
  "Wählen Sie: die Daten auf dem Gerät behalten, den Stand dieses Tabs übernehmen oder abbrechen.";

/**
 * A write would overwrite the bytes of a newer data format (REL-07).
 *
 * The bytes stay as they are, so that they can be exported and the
 * installation can be reset by the person.
 */
export const REASON_NEWER_STATE_WRITE =
  "Speichern nicht möglich: Die gespeicherten Daten stammen aus einer neueren Version. Sie wurden nicht verändert.";
