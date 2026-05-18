import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.GITHUB_PAGES === "true" ? "/jiinro-demo/" : "/",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 3410,
  },
  preview: {
    host: "0.0.0.0",
    port: 3410,
  },
});
