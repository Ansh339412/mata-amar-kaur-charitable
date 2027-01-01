import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  define: { __OFFLINE__: "false" },
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": { target: "http://127.0.0.1:8787", changeOrigin: false },
      "/manage/api": { target: "http://127.0.0.1:8787", changeOrigin: false },
    },
  },
  build: {
    assetsInlineLimit: 0,
    rollupOptions: {
      input: { site: "index.html", staff: "manage/index.html" },
    },
  },
});
