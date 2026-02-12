import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // 👈 this replaces old postcss setup
  ],
  resolve: {
    dedupe: ["react", "react-dom"],
  },
});
