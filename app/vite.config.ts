import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// The build produces one self-contained file, so the application can be served
// without a server and works offline (LOC-01, PLT-02).
export default defineConfig({
  root: ".",
  plugins: [viteSingleFile()],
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
