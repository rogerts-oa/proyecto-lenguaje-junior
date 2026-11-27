/** "⌘" en Mac y dispositivos de Apple; "Ctrl" en el resto. */
export function teclaModificadora(): string {
  return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "⌘" : "Ctrl";
}
