import { qrGrid } from '../qr';

// Redessine la grille à partir du tracé, pour vérifier qu'il correspond bien au code calculé.
function cells(path: string, size: number): boolean[][] {
  const grid = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  for (const match of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    const [x, y, width] = [Number(match[1]), Number(match[2]), Number(match[3])];
    for (let i = 0; i < width; i += 1) grid[y]![x + i] = true;
  }
  return grid;
}

describe('qrGrid', () => {
  it('produit une grille carrée avec ses trois repères de coin', () => {
    const { size, path } = qrGrid('tribe://u/marie.t');
    expect(size).toBeGreaterThanOrEqual(21);
    const grid = cells(path, size);
    // Un repère : bord plein de 7 carrés, puis un anneau clair.
    for (const [row, column] of [
      [0, 0],
      [0, size - 7],
      [size - 7, 0],
    ] as const) {
      expect(grid[row]!.slice(column, column + 7).every(Boolean)).toBe(true);
      expect(grid[row + 1]![column + 1]).toBe(false);
      expect(grid[row + 3]![column + 3]).toBe(true);
    }
  });

  it('change avec le lien et reste stable pour un même lien', () => {
    expect(qrGrid('tribe://u/marie.t').path).toBe(qrGrid('tribe://u/marie.t').path);
    expect(qrGrid('tribe://u/marie.t').path).not.toBe(qrGrid('tribe://u/max').path);
  });
});
