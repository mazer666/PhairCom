/**
 * The error of the board domain (COM-02).
 *
 * The error lives in its own module so that the modules of the domain can
 * use it without importing each other in a circle.
 */

/** Raised when a board operation is not allowed by the domain rules. */
export class BoardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BoardError";
  }
}
