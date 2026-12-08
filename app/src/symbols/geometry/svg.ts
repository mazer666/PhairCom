/**
 * The renderer of the symbol artwork (SYM-01, F-04).
 *
 * The renderer turns the shapes of a concept into SVG. Two styles exist:
 *
 * - Style A ("ruhige Farbflächen") fills the body in the house colour and
 *   the accent in the second colour, with a thin dark contour.
 * - Style B ("Strichzeichnung") leaves the body unfilled and draws a strong
 *   dark contour, so the motif survives grayscale and paper (D-034).
 *
 * Both styles come from the same shapes, so the two variants of a concept
 * always show the same meaning (F-04).
 *
 * The renderer only writes the attributes it knows; a shape cannot smuggle
 * anything else into the document.
 */

import type { Shape, ShapeRole } from "./shapes.js";
import { VIEW_BOX_SIZE } from "./shapes.js";

/** The two styles of the artwork. */
export const ARTWORK_STYLES = ["fill", "outline"] as const;
export type ArtworkStyle = (typeof ARTWORK_STYLES)[number];

/** The house colour of the body in style A. */
export const BODY_COLOR = "#145A53";
/**
 * The second house colour, for the part that carries the meaning.
 *
 * The colour was deepened in December 2026 (issue #34): on the paper of
 * the drawing the old sand reached only 2.9:1, which is less than the 3:1
 * that a meaningful part of a pictogram has to reach. The deeper sand
 * reaches 3.5:1 on the paper and 3.9:1 on white paper.
 */
export const ACCENT_COLOR = "#AD7626";
/** The dark contour of every style. */
export const INK_COLOR = "#182B2A";
/**
 * The light ground of the motif.
 *
 * The ground is the paper of the drawing: the pictogram stands on it in
 * every design of the interface, so that the drawing keeps the same
 * contrast and the same meaning in every design (issue #34).
 */
export const GROUND_COLOR = "#F6F1E8";

/** The contour width of style A. */
const FILL_STROKE = "2.5";
/** The contour width of style B. */
const OUTLINE_STROKE = "3.3";
/** The width of an open line. */
const LINE_WIDTH = "3";

/** The colours and the stroke width of one role in one style. */
interface RoleStyle {
  fill: string;
  stroke: string;
  width: string;
}

/** The style of every role in style A: filled surfaces with a thin contour. */
const FILL_ROLES: Readonly<Record<ShapeRole, RoleStyle>> = {
  body: { fill: BODY_COLOR, stroke: INK_COLOR, width: FILL_STROKE },
  accent: { fill: ACCENT_COLOR, stroke: INK_COLOR, width: FILL_STROKE },
  solid: { fill: INK_COLOR, stroke: INK_COLOR, width: FILL_STROKE },
  ground: { fill: GROUND_COLOR, stroke: INK_COLOR, width: FILL_STROKE },
  line: { fill: "none", stroke: INK_COLOR, width: LINE_WIDTH },
};

/** The style of every role in style B: a strong contour and no body colour. */
const OUTLINE_ROLES: Readonly<Record<ShapeRole, RoleStyle>> = {
  body: { fill: "none", stroke: INK_COLOR, width: OUTLINE_STROKE },
  accent: { fill: "none", stroke: INK_COLOR, width: OUTLINE_STROKE },
  solid: { fill: INK_COLOR, stroke: INK_COLOR, width: OUTLINE_STROKE },
  ground: { fill: GROUND_COLOR, stroke: INK_COLOR, width: OUTLINE_STROKE },
  line: { fill: "none", stroke: INK_COLOR, width: LINE_WIDTH },
};

/** The style table of one style. */
function rolesOf(style: ArtworkStyle): Readonly<Record<ShapeRole, RoleStyle>> {
  return style === "fill" ? FILL_ROLES : OUTLINE_ROLES;
}

/** The stroke width of one shape: the width of the shape wins over the role. */
function strokeWidthOf(shape: Shape, role: RoleStyle): string {
  const own = "width" in shape ? shape.width : undefined;
  return String(own ?? role.width);
}

/** The attributes of one shape, written in a fixed order. */
function attributesOf(shape: Shape, style: ArtworkStyle): string {
  const role = rolesOf(style)[shape.role];
  const parts = [
    `class="sym-${shape.role}"`,
    `fill="${role.fill}"`,
    `stroke="${role.stroke}"`,
    `stroke-width="${strokeWidthOf(shape, role)}"`,
  ];
  if (shape.kind === "path") {
    parts.push(`d="${shape.d}"`);
  } else if (shape.kind === "circle") {
    parts.push(`cx="${shape.cx}"`, `cy="${shape.cy}"`, `r="${shape.r}"`);
  } else if (shape.kind === "ellipse") {
    parts.push(
      `cx="${shape.cx}"`,
      `cy="${shape.cy}"`,
      `rx="${shape.rx}"`,
      `ry="${shape.ry}"`,
    );
  } else if (shape.kind === "rect") {
    parts.push(
      `x="${shape.x}"`,
      `y="${shape.y}"`,
      `width="${shape.w}"`,
      `height="${shape.h}"`,
    );
    if (shape.rx !== undefined) {
      parts.push(`rx="${shape.rx}"`);
    }
  } else {
    parts.push(
      `x1="${shape.x1}"`,
      `y1="${shape.y1}"`,
      `x2="${shape.x2}"`,
      `y2="${shape.y2}"`,
    );
  }
  parts.push(`stroke-linecap="round"`, `stroke-linejoin="round"`);
  if (shape.transform !== undefined) {
    parts.push(`transform="${shape.transform}"`);
  }
  return parts.join(" ");
}

/** The SVG element of one shape. */
function elementOf(shape: Shape, style: ArtworkStyle): string {
  const attributes = attributesOf(shape, style);
  if (shape.kind === "line") {
    return `<line ${attributes}/>`;
  }
  return `<${shape.kind} ${attributes}/>`;
}

/**
 * The inner markup of the artwork, without the surrounding svg element.
 *
 * The caller decides how the motif is placed, so the same markup serves the
 * board, the print preview and the raster export.
 */
export function artworkMarkup(shapes: readonly Shape[], style: ArtworkStyle): string {
  return shapes.map((shape) => elementOf(shape, style)).join("");
}

/**
 * The complete SVG document of one motif.
 *
 * The title carries the name of the concept, so a screen reader and a
 * printing program both know what the picture means (ACC-01).
 */
export function artworkSvg(
  shapes: readonly Shape[],
  style: ArtworkStyle,
  title: string,
  size = VIEW_BOX_SIZE,
): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}"`,
    ` width="${size}" height="${size}" role="img" aria-label="${escapeXml(title)}">`,
    artworkMarkup(shapes, style),
    "</svg>",
  ].join("");
}

/** Escapes the characters that are not allowed in an attribute value. */
function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
