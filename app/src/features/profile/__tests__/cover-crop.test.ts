import { clampView, cropRect, coverScale, MAX_ZOOM } from '../cover-crop';

const photo = { width: 4000, height: 3000 };
const frame = { width: 400, height: 200 };

describe('recadrage de l’image de fond', () => {
  it('couvre le cadre au départ', () => {
    expect(coverScale(photo, frame)).toBeCloseTo(0.1);
  });

  it('prend le centre de la photo sans déplacement', () => {
    expect(cropRect(photo, frame, { zoom: 1, x: 0, y: 0 })).toEqual({
      originX: 0,
      originY: 500,
      width: 4000,
      height: 2000,
    });
  });

  it('suit la photo quand on la glisse vers le bas : on voit son haut', () => {
    expect(cropRect(photo, frame, { zoom: 1, x: 0, y: 50 })).toEqual({
      originX: 0,
      originY: 0,
      width: 4000,
      height: 2000,
    });
  });

  it('ne laisse jamais de vide dans le cadre', () => {
    const view = clampView(photo, frame, { zoom: 1, x: 300, y: -900 });
    expect(view).toEqual({ zoom: 1, x: 0, y: -50 });
  });

  it('agrandit sans dépasser la limite', () => {
    expect(clampView(photo, frame, { zoom: 10, x: 0, y: 0 }).zoom).toBe(MAX_ZOOM);
    expect(cropRect(photo, frame, { zoom: 2, x: 0, y: 0 })).toEqual({
      originX: 1000,
      originY: 1000,
      width: 2000,
      height: 1000,
    });
  });
});
