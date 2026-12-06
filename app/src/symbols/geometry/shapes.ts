/**
 * The shape model of the symbol artwork (SYM-01, F-04).
 *
 * Every concept is drawn once, as a list of shapes with a role. The two
 * artwork styles are rendered from that same list, so the two variants of a
 * concept always show the same thing and can never drift apart.
 *
 * The shapes are plain data: no DOM, no storage, no network. The renderer
 * in `svg.ts` turns them into markup.
 */

/** The role of a shape; it decides the colour in both styles. */
export type ShapeRole =
  /** The main body of the motif; the house colour in style A. */
  | "body"
  /** The second colour of the motif, for the part that carries the meaning. */
  | "accent"
  /** A small solid part that stays dark in both styles, such as an eye. */
  | "solid"
  /** The light ground of the motif. */
  | "ground"
  /** An open line, such as an arrow shaft. */
  | "line";

/** One shape of a motif. */
export type Shape =
  | { kind: "path"; d: string; role: ShapeRole; width?: number; transform?: string }
  | {
      kind: "circle";
      cx: number;
      cy: number;
      r: number;
      role: ShapeRole;
      width?: number;
      transform?: string;
    }
  | {
      kind: "ellipse";
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      role: ShapeRole;
      width?: number;
      transform?: string;
    }
  | {
      kind: "rect";
      x: number;
      y: number;
      w: number;
      h: number;
      rx?: number;
      role: ShapeRole;
      width?: number;
      transform?: string;
    }
  | {
      kind: "line";
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      role: ShapeRole;
      width?: number;
      transform?: string;
    };

/** One concept of the artwork. */
export interface ConceptArt {
  /** The id of the concept the artwork belongs to. */
  id: string;
  /** The shapes of the motif, in the order they are drawn. */
  shapes: readonly Shape[];
}

/** The square the motifs are drawn in; the house grid of the symbol set. */
export const VIEW_BOX_SIZE = 64;

/** Moves a figure to a place in the motif. */
export function place(
  shapes: readonly Shape[],
  x: number,
  y: number,
  scale = 1,
): Shape[] {
  const transform = scale === 1 ? `translate(${x} ${y})` : `translate(${x} ${y}) scale(${scale})`;
  return shapes.map((shape) => ({ ...shape, transform }));
}
