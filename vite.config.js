import { defineConfig } from "vite";

export default defineConfig({
  root: ".", // project root
  server: {
    open: true,
    port: 5173,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: "index.html", // homepage
        explore: "explore.html", // explore page
        planner: "planner.html", // planner page
        details: "details.html", // details page
      },
    },
  },
});
