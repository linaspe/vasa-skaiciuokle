import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "./", // Ensures assets are loaded with relative paths
  build: {
    // Enable Rolldown for the production build
    rolldown: true,
  },
  server: {
    host: true, // bind to 0.0.0.0 to be accessible externally
    port: 5173,
    strictPort: true,
  },
  preview: {
    host: true,
    port: 5173,
  },
  optimizeDeps: {
    rolldownOptions: {}, // Use rolldownOptions instead of rollupOptions
  },
});
