// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  server: { port: 4321 },
  markdown: {
    // Shiki no conoce Junior: los bloques de código de las lecciones se muestran con el estilo del sitio.
    syntaxHighlight: false,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
