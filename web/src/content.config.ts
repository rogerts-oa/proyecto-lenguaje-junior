import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * Lecciones del tutorial: un archivo Markdown por tema en src/content/lecciones/.
 * `ejemplo` es el nombre (sin extensión) de su programa en src/ejemplos/lecciones/.
 */
const lecciones = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/lecciones" }),
  schema: z.object({
    titulo: z.string(),
    orden: z.number().int().positive(),
    resumen: z.string(),
    ejemplo: z.string(),
    pruebalo: z.string(),
  }),
});

export const collections = { lecciones };
