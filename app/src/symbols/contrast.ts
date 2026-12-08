/**
 * The contrast of two colours (SYM-01, ACC-01, issue #34).
 *
 * The module knows the formula of the contrast ratio and nothing else. The
 * ratio says how far two colours stand from each other: 1:1 means that a
 * person cannot tell them apart, 21:1 is the highest difference that two
 * colours can have. A meaningful part of a pictogram has to reach 3:1
 * against the surface it stands on.
 *
 * The module is pure: no DOM, no storage, no network.
 */

/** One colour, with its three parts from 0 to 255. */
export type Rgb = readonly [number, number, number];

/** The ratio that a meaningful part of a pictogram has to reach. */
export const CONTRAST_LIMIT = 3;

/** Reads a colour of the form "#rrggbb" into its three parts. */
export function hexToRgb(hex: string): Rgb {
  const value = hex.replace("#", "");
  if (value.length !== 6) {
    throw new Error("a colour needs six digits: " + hex);
  }
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

/** The relative luminance of a colour, between 0 and 1. */
export function relativeLuminance(rgb: Rgb): number {
  const part = (value: number): number => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * part(rgb[0]) + 0.7152 * part(rgb[1]) + 0.0722 * part(rgb[2]);
}

/** The contrast ratio of two colours, from 1 to 21. */
export function contrastRatio(first: Rgb, second: Rgb): number {
  const high = Math.max(relativeLuminance(first), relativeLuminance(second));
  const low = Math.min(relativeLuminance(first), relativeLuminance(second));
  return (high + 0.05) / (low + 0.05);
}

/** The contrast ratio of two colours of the form "#rrggbb". */
export function contrastOfHex(first: string, second: string): number {
  return contrastRatio(hexToRgb(first), hexToRgb(second));
}
