import { create } from 'qrcode/lib/core/qrcode';

export type QrGrid = { size: number; path: string };

/**
 * La grille d'un code QR, sous forme d'un seul tracé SVG (une unité = un carré).
 * Le calcul se fait sur l'appareil : le lien n'est envoyé à aucun service.
 */
export function qrGrid(text: string): QrGrid {
  const { size, data } = create(text, { errorCorrectionLevel: 'M' }).modules;
  let path = '';
  for (let row = 0; row < size; row += 1) {
    let start = -1;
    for (let column = 0; column <= size; column += 1) {
      const dark = column < size && data[row * size + column] === 1;
      if (dark && start < 0) start = column;
      if (!dark && start >= 0) {
        path += `M${start} ${row}h${column - start}v1h-${column - start}z`;
        start = -1;
      }
    }
  }
  return { size, path };
}
