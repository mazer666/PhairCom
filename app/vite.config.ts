import { defineConfig } from "vite";

// Browser-first build. The offline single-file variant is produced with
// vite-plugin-singlefile so a board can be served without a server (LOC-01, PLT-02).
export default defineConfig({
  root: ".",
  build: {
    outDir: "dist-app",
    target: "es2022",
    sourcemap: true,
  },
  server: {
    port: 5173,
  },
});
