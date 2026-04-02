import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget = env.VITE_API_PROXY_TARGET || "http://localhost:4000";

  return {
    plugins: [react()],
    server: {
      proxy: {
        "/health": {
          target: proxyTarget,
          changeOrigin: true
        },
        "/api": {
          target: proxyTarget,
          changeOrigin: true
        }
      }
    }
  };
});
