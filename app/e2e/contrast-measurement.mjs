/**
 * Measuring the contrast of a drawn symbol (SYM-01, ACC-01, issue #34).
 *
 * The module measures what the browser really paints. It takes pictures of
 * the drawing, reads their pixels and compares the colour of the parts of
 * the motif with the colour of the surface they stand on. It never compares
 * two values of the palette.
 *
 * The method reads the paint without guessing it. Every part of the motif
 * is painted twice: once on the surface of the tile and once on a ground
 * that is known (magenta). From the two pictures the coverage of the paint
 * is read for every pixel, because the difference of the two pictures is
 * the part of the ground that the paint does not cover. The pixels that the
 * paint covers completely carry the colour of the paint itself.
 *
 * A third picture without any paint shows the surface. Only the pixels that
 * differ from that picture belong to the motif, so nothing else can be
 * mistaken for a colour of the drawing.
 *
 * The soft edge of a stroke is a blend of the paint and its ground. Such a
 * blend is not a colour of the motif and would only lower the measured
 * result, so it does not count.
 */

/** The ratio that a meaningful part of a pictogram has to reach. */
export const CONTRAST_LIMIT = 3;

/** The ground of the second picture; a colour that no motif uses. */
const GROUND = "rgb(255, 0, 255)";

/**
 * The name under which the pictures wait in the page between the steps.
 *
 * The name is written out in the functions of the page, because a function
 * of the page has no access to the constants of this file.
 */

/**
 * Reads the three pictures of one drawing into the page.
 *
 * The function runs inside the page, because the browser has to decode the
 * pictures the way it painted them.
 */
async function decodePictures(pictures) {
  const read = async (url) => {
    const image = new Image();
    await new Promise((resolve) => {
      image.onload = () => resolve();
      image.onerror = () => resolve();
      image.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    context.drawImage(image, 0, 0);
    const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
    return { data, width: canvas.width, height: canvas.height };
  };
  window.__phaircomContrast = {
    first: await read(pictures.onSurface),
    second: await read(pictures.onGround),
    ground: await read(pictures.surface),
  };
  return true;
}

/** The colour of the surface: the most frequent colour of the empty tile. */
function surfaceColour() {
  const ground = window.__phaircomContrast.ground;
  const counts = new Map();
  for (let y = 0; y < ground.height; y += 1) {
    for (let x = 0; x < ground.width; x += 1) {
      const offset = (y * ground.width + x) * 4;
      const key = ground.data[offset] + "," + ground.data[offset + 1] + "," + ground.data[offset + 2];
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  let best = "";
  let most = 0;
  for (const [key, count] of counts) {
    if (count > most) {
      most = count;
      best = key;
    }
  }
  return { rgb: best.split(",").map(Number), count: most };
}

/**
 * The colours of the paint and the number of their pixels.
 *
 * A pixel belongs to the motif when it differs from the empty tile. Its
 * coverage tells whether the paint covers it completely; only a complete
 * coverage carries the colour of the paint.
 */
function paintColours(surface) {
  const { first, second, ground } = window.__phaircomContrast;
  const groundColour = [255, 0, 255];
  let channel = 0;
  for (let index = 1; index < 3; index += 1) {
    const apart = Math.abs(surface[index] - groundColour[index]);
    const other = Math.abs(surface[channel] - groundColour[channel]);
    if (apart > other) {
      channel = index;
    }
  }
  const span = surface[channel] - groundColour[channel];
  const paints = new Map();
  for (let y = 0; y < first.height; y += 1) {
    for (let x = 0; x < first.width; x += 1) {
      const own = (y * first.width + x) * 4;
      const bare = (y * ground.width + x) * 4;
      const onSurface = [first.data[own], first.data[own + 1], first.data[own + 2]];
      const empty = [ground.data[bare], ground.data[bare + 1], ground.data[bare + 2]];
      if (onSurface.join() === empty.join()) {
        continue;
      }
      const coverage = 1 - (onSurface[channel] - second.data[own + channel]) / span;
      if (coverage < 0.995) {
        continue;
      }
      const key = onSurface.join(",");
      paints.set(key, (paints.get(key) ?? 0) + 1);
    }
  }
  return [...paints.entries()];
}

/** The ratio of every colour of the paint to the surface of the tile. */
function contrastColours(input) {
  const surface = input.surface;
  const paints = input.paints;
  const luminance = (rgb) => {
    const part = (value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * part(rgb[0]) + 0.7152 * part(rgb[1]) + 0.0722 * part(rgb[2]);
  };
  const ratio = (first, second) => {
    const high = Math.max(luminance(first), luminance(second));
    const low = Math.min(luminance(first), luminance(second));
    return (high + 0.05) / (low + 0.05);
  };
  return paints
    .map(([key, count]) => {
      const rgb = key.split(",").map(Number);
      const hex = "#" + rgb.map((value) => value.toString(16).padStart(2, "0")).join("");
      return { hex, count, contrast: Math.round(ratio(rgb, surface) * 100) / 100 };
    })
    .sort((first, second) => first.contrast - second.contrast);
}

/**
 * Shows only the shapes of one role of the motif.
 *
 * Without a role the whole motif is shown. The shapes carry the name of
 * their role, so the measurement of one role knows the colour of that role
 * and not the colour of the shapes around it.
 */
async function prepareDrawing(page, selector, role) {
  await page.evaluate(
    ({ selector, role }) => {
      const drawing = document.querySelector(selector);
      if (drawing === null) {
        return;
      }
      if (drawing.getAttribute("data-measured") === null) {
        drawing.setAttribute("data-measured", "yes");
        drawing.setAttribute("data-measured-style", drawing.getAttribute("style") ?? "");
      }
      for (const shape of drawing.querySelectorAll("path, circle, ellipse, rect, line")) {
        const name = shape.getAttribute("class") ?? "";
        const visible = role === null || (role !== "" && name === "sym-" + role);
        shape.style.visibility = visible ? "visible" : "hidden";
      }
    },
    { selector, role },
  );
}

/** Puts the ground of the second picture behind the drawing. */
async function prepareGround(page, selector, ground) {
  await page.evaluate(
    ({ selector, ground }) => {
      const drawing = document.querySelector(selector);
      if (drawing !== null) {
        drawing.style.backgroundColor = ground;
      }
    },
    { selector, ground },
  );
}

/** Gives the drawing back the state it had before the measurement. */
async function restoreDrawing(page, selector) {
  await page.evaluate((selector) => {
    const drawing = document.querySelector(selector);
    if (drawing === null) {
      return;
    }
    const previous = drawing.getAttribute("data-measured-style");
    if (previous !== null) {
      if (previous === "") {
        drawing.removeAttribute("style");
      } else {
        drawing.setAttribute("style", previous);
      }
    }
    drawing.removeAttribute("data-measured");
    drawing.removeAttribute("data-measured-style");
    for (const shape of drawing.querySelectorAll("path, circle, ellipse, rect, line")) {
      shape.style.visibility = "";
    }
  }, selector);
}

/** The picture of the drawing, as a data address. */
async function picture(page, selector) {
  const image = await page.locator(selector).screenshot({ animations: "disabled" });
  return "data:image/png;base64," + image.toString("base64");
}

/**
 * Measures the colours of the paint against the surface of the tile.
 *
 * The role limits the measurement to one part of the motif. Without a role
 * the whole motif is measured, which is enough to see that a part of the
 * motif has no contrast at all.
 */
export async function measureDrawing(page, selector, role = null, bare = null) {
  await prepareDrawing(page, selector, role);
  try {
    const onSurface = await picture(page, selector);
    await prepareGround(page, selector, GROUND);
    const onGround = await picture(page, selector);
    await prepareGround(page, selector, "");
    if (bare === null) {
      await prepareDrawing(page, selector, "");
      bare = await picture(page, selector);
    }
    await page.evaluate(decodePictures, { onSurface, onGround, surface: bare });
    const surface = await page.evaluate(surfaceColour);
    const paints = await page.evaluate(paintColours, surface.rgb);
    const colours = await page.evaluate(contrastColours, { surface: surface.rgb, paints });
    return { surface: { hex: hexOf(surface.rgb), count: surface.count }, colours, bare };
  } finally {
    await restoreDrawing(page, selector);
  }
}

/** The colour of three parts as it is written in a stylesheet. */
function hexOf(rgb) {
  return "#" + rgb.map((value) => value.toString(16).padStart(2, "0")).join("");
}

/**
 * Measures every role of one motif against the surface of the tile.
 *
 * The picture of the empty tile is read once and used for every role of
 * the motif, because the surface does not change between the roles.
 */
export async function measureConcept(page, selector) {
  const roles = await rolesOf(page, selector);
  const parts = [];
  let bare = null;
  let surface = "";
  for (const role of roles.length > 0 ? roles : [null]) {
    const result = await measureDrawing(page, selector, role, bare);
    bare = result.bare;
    surface = result.surface.hex;
    for (const colour of result.colours) {
      parts.push({ role: role ?? "all", hex: colour.hex, count: colour.count, contrast: colour.contrast });
    }
  }
  return { surface, parts };
}

/** The roles of one drawing, in the order the shapes are drawn. */
export async function rolesOf(page, selector) {
  return await page.evaluate((selector) => {
    const drawing = document.querySelector(selector);
    if (drawing === null) {
      return [];
    }
    const roles = [];
    for (const shape of drawing.querySelectorAll("path, circle, ellipse, rect, line")) {
      const name = shape.getAttribute("class") ?? "";
      if (name.startsWith("sym-") && !roles.includes(name.slice(4))) {
        roles.push(name.slice(4));
      }
    }
    return roles;
  }, selector);
}
