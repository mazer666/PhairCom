import { defineConfig } from "vite";
import type { Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { bundleReportPlugin } from "./vite-plugin-bundle-report.js";

// The build produces one self-contained file, so the application can be served
// without a server and works offline (LOC-01, PLT-02).

/**
 * The revision of the build (REL-07).
 *
 * The revision names the build, so the page can say which release answers.
 * The environment wins, so a release can be built with a chosen revision;
 * otherwise the commit of the checkout is used.
 */
function buildRevision(): string {
  const given = process.env["PHAIRCOM_REVISION"];
  if (typeof given === "string" && given.trim().length > 0) {
    return given.trim();
  }
  try {
    return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return "dev";
  }
}

/**
 * Writes the revision of the build into the page.
 *
 * The service worker reads the revision from the page it serves, so the
 * shell in the cache always carries the revision of the build it holds.
 */
function revisionPlugin(revision: string): Plugin {
  const safe = /^[A-Za-z0-9._-]{1,64}$/.test(revision) ? revision : "dev";
  return {
    name: "phaircom-revision",
    transformIndexHtml(html: string): string {
      const tag = '<meta name="phaircom-revision" content="' + safe + '" />';
      return html.replace("</head>", tag + "</head>");
    },
  };
}

const appRoot = fileURLToPath(new URL("./", import.meta.url));

// The report of the parts of the bundle goes into the build folder, so that a
// decision about the space is made with numbers (PERF-01).
const bundleReport = join(appRoot, "build", "bundle-report.json");

export default defineConfig({
  root: ".",
  plugins: [
    revisionPlugin(buildRevision()),
    bundleReportPlugin(bundleReport, appRoot),
    viteSingleFile(),
  ],
  build: {
    outDir: "dist-app",
    target: "es2022",
    sourcemap: false,
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
  },
  server: {
    port: 5173,
  },
});
