/** Devuelve una copia de las lecciones ordenada por su número de orden. */
export function ordenar<T extends { orden: number }>(lecciones: readonly T[]): T[] {
  return [...lecciones].sort((a, b) => a.orden - b.orden);
}

/** Lección anterior y siguiente de `id` dentro de una lista ya ordenada. */
export function vecinas<T extends { id: string }>(
  ordenadas: readonly T[],
  id: string,
): { anterior: T | null; siguiente: T | null } {
  const indice = ordenadas.findIndex((leccion) => leccion.id === id);
  if (indice === -1) return { anterior: null, siguiente: null };
  return {
    anterior: ordenadas[indice - 1] ?? null,
    siguiente: ordenadas[indice + 1] ?? null,
  };
}
