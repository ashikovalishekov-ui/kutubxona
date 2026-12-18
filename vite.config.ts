import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: {
    process: JSON.stringify({
      env: {
        NODE_ENV: "development",
      },
    }),
  },
  server: {
    proxy: {
      "/api/imgbb/upload": {
        target: "https://imgsharehub.com/api/v1/upload",
        changeOrigin: true,
        rewrite: () => "",
      },
    },
  },
});
