import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    "process.env": {},
  },
  server: {
    proxy: {
      "/api/imgbb/upload": {
        target: "https://api.imgbb.com/1/upload",
        changeOrigin: true,
        rewrite: () => "",
      },
    },
  },
});
