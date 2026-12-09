/**
 * Two releases of the application for the browser checks (REL-07).
 *
 * The helpers build the application twice with two different revisions and
 * serve them from one origin, so a returning client meets a new release
 * at the same address. The server can also answer with a broken or a
 * missing document, which is the case of an incomplete update.
 *
 * No network beyond the loopback interface, no dependency beyond the ones
 * of the project.
 */

import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { readFile, rm, mkdir } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

/** The root of the application. */
const appRoot = fileURLToPath(new URL("../", import.meta.url));

/** The build tool of the project. */
const viteBin = fileURLToPath(new URL("../node_modules/vite/bin/vite.js", import.meta.url));

/** The directory of the releases of the checks; it is not part of the sources. */
const releaseRoot = join(appRoot, "build");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
};

/** A document that is not a complete shell. */
const BROKEN_DOCUMENT =
  "<!DOCTYPE html><html><head><title>PhairCom</title></head>" +
  "<body><p>Die Auslieferung ist unvollständig.</p></body></html>";

/**
 * Builds a release with its own revision.
 *
 * The build is the ordinary build of the project, so the worker of the
 * release is the file of the sources and does not know the revision. The
 * revision is written into the page by the build.
 */
export async function buildRelease(revision, name) {
  const directory = join(releaseRoot, name);
  await rm(directory, { recursive: true, force: true });
  await mkdir(directory, { recursive: true });
  await run(process.execPath, [viteBin, "build", "--outDir", join("build", name), "--emptyOutDir"], {
    PHAIRCOM_REVISION: revision,
  });
  return directory;
}

/** Removes the releases of the checks again. */
export async function removeReleases() {
  await rm(releaseRoot, { recursive: true, force: true });
}

/**
 * A server that answers with the release it is told to serve.
 *
 * The modes "broken" and "missing" stand for a deployment that is not
 * complete; the release of the directory is the ordinary case.
 */
export async function startReleaseServer() {
  let mode = { kind: "release", directory: null };
  const server = createServer(async (request, response) => {
    const requested = normalize(decodeURIComponent((request.url || "/").split("?")[0]));
    if (mode.kind === "broken") {
      response.writeHead(200, { "content-type": TYPES[".html"], "cache-control": "no-store" });
      response.end(BROKEN_DOCUMENT);
      return;
    }
    if (mode.kind === "missing") {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("not found");
      return;
    }
    await sendFile(mode.directory, requested, response);
  });
  const port = await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
  return {
    origin: "http://127.0.0.1:" + port,
    serve(directory) {
      mode = { kind: "release", directory };
    },
    serveBroken() {
      mode = { kind: "broken", directory: null };
    },
    serveMissing() {
      mode = { kind: "missing", directory: null };
    },
    close() {
      server.close();
    },
  };
}

/** Sends a file of the release, or the answer that the file is missing. */
async function sendFile(directory, requested, response) {
  const file = requested === "/" ? "index.html" : requested.replace(/^\/+/, "");
  try {
    const body = await readFile(join(directory, file));
    response.writeHead(200, {
      "content-type": TYPES[extname(file)] || "application/octet-stream",
      "cache-control": "no-store",
    });
    response.end(body);
  } catch {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("not found");
  }
}

/** Runs a command and fails when it does not succeed. */
function run(command, args, environment) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: appRoot,
      env: { ...process.env, ...environment },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    child.stdout.on("data", (chunk) => (output += String(chunk)));
    child.stderr.on("data", (chunk) => (output += String(chunk)));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve(output);
        return;
      }
      reject(new Error("the build failed: " + output));
    });
  });
}
