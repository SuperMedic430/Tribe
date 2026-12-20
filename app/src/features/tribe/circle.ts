/**
 * Le cercle de la tribu de Découverte, choisi par JC le 20 déc. (maquette « La grotte ») :
 * un petit humain par ami, posés en anneaux autour de la recherche. Le premier anneau se remplit,
 * puis le suivant, un peu plus grand : le cercle grossit avec la tribu, jusqu'au pointillé de la limite.
 */
export type CircleGeometry = {
  /** Rayon de l'anneau le plus près du centre. */
  first: number;
  /** Écart entre deux anneaux. */
  gap: number;
  /** Distance entre deux humains d'un même anneau. */
  spacing: number;
  /** Largeur d'un humain. */
  figure: number;
  /** Rayon du pointillé de la limite. */
  limit: number;
};

export type Spot = { x: number; y: number; ring: number; radius: number };

/** Tout se règle sur le rayon de la limite : 176 sur un iPhone ordinaire, environ 150 sur le Duo. */
export function circleGeometry(limit: number): CircleGeometry {
  return {
    first: limit * 0.62,
    gap: limit * 0.08,
    spacing: limit * 0.112,
    figure: limit * 0.108,
    limit,
  };
}

/** Combien d'humains tiennent sur un anneau de ce rayon. */
export function ringCapacity(radius: number, spacing: number): number {
  return Math.max(1, Math.floor((2 * Math.PI * radius) / spacing));
}

/**
 * La place de chaque ami, par rapport au centre du cercle (x vers la droite, y vers le bas).
 * Le premier ami est en haut ; sur un anneau pas encore plein, les amis s'écartent également.
 */
export function placeTribe(count: number, geometry: CircleGeometry): Spot[] {
  const spots: Spot[] = [];
  let radius = geometry.first;
  let left = Math.max(0, Math.floor(count));
  let ring = 0;
  while (left > 0) {
    const capacity = ringCapacity(radius, geometry.spacing);
    const here = Math.min(capacity, left);
    // Un anneau sur deux est décalé d'une demi-place, pour que les humains ne s'alignent pas en rayons.
    const shift = ring % 2 === 1 ? Math.PI / capacity : 0;
    for (let i = 0; i < here; i++) {
      const angle = -Math.PI / 2 + shift + (2 * Math.PI * i) / here;
      spots.push({ x: radius * Math.cos(angle), y: radius * Math.sin(angle), ring, radius });
    }
    left -= here;
    radius += geometry.gap;
    ring += 1;
  }
  return spots;
}

/** L'ami le plus proche d'un toucher, s'il est assez près ; sinon null. */
export function spotAt(spots: Spot[], x: number, y: number, reach: number): number | null {
  let best: number | null = null;
  let bestDistance = reach * reach;
  spots.forEach((spot, index) => {
    const distance = (spot.x - x) ** 2 + (spot.y - y) ** 2;
    if (distance <= bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}
