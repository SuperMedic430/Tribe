import { circleGeometry, placeTribe, ringCapacity, spotAt } from '../circle';

describe('placeTribe', () => {
  const geometry = circleGeometry(176);

  it('met un humain par ami', () => {
    expect(placeTribe(0, geometry)).toHaveLength(0);
    expect(placeTribe(4, geometry)).toHaveLength(4);
    expect(placeTribe(70, geometry)).toHaveLength(70);
  });

  it('pose les premiers amis sur le premier anneau, le premier en haut', () => {
    const spots = placeTribe(4, geometry);
    expect(spots.every((spot) => spot.ring === 0)).toBe(true);
    expect(spots[0]!.x).toBeCloseTo(0);
    expect(spots[0]!.y).toBeCloseTo(-geometry.first);
  });

  it('fait grossir le cercle quand le premier anneau est plein', () => {
    const first = ringCapacity(geometry.first, geometry.spacing);
    const spots = placeTribe(first + 1, geometry);
    expect(spots[first]!.ring).toBe(1);
    expect(spots[first]!.radius).toBeGreaterThan(spots[0]!.radius);
  });

  it('garde les 200 à l’intérieur de la limite, sur iPhone comme sur le Duo', () => {
    for (const limit of [150, 176]) {
      const g = circleGeometry(limit);
      const spots = placeTribe(200, g);
      expect(spots).toHaveLength(200);
      const outer = Math.max(...spots.map((spot) => spot.radius));
      expect(outer + g.figure / 2).toBeLessThanOrEqual(limit + 1);
    }
  });
});

describe('spotAt', () => {
  it('trouve l’ami touché, et personne quand on touche loin de tous', () => {
    const spots = placeTribe(4, circleGeometry(176));
    expect(spotAt(spots, spots[2]!.x + 3, spots[2]!.y - 2, 16)).toBe(2);
    expect(spotAt(spots, 0, 0, 16)).toBeNull();
  });
});
