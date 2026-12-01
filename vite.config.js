import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const configuredApi = env.VITE_API_URL || "http://localhost:3000/api";
  const target = new URL(configuredApi, "http://localhost:3000").origin;

  return {
    server: {
      proxy: {
        "/api": {
          target,
          changeOrigin: true,
        },
      },
    },
  };
});
