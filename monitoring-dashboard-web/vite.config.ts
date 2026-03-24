import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Dev server URL for HMR (avoid localhost IPv4/IPv6 mismatch with the browser). */
const devHost = process.env.VITE_DEV_HOST ?? "127.0.0.1";
const devPort = 5173;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  server: {
    host: devHost,
    port: devPort,
    strictPort: true,
    hmr: {
      protocol: "ws",
      host: devHost,
      port: devPort,
      clientPort: devPort,
    },
    proxy: {
      "/api": {
        target: "http://localhost:5136",
        changeOrigin: true,
        secure: false,
      },
      "/hubs": {
        target: "http://localhost:5136",
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
});
