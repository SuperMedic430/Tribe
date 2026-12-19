import { maxMediaHeight, statusCorner, topRightClearance } from '../status-corner';

describe('topRightClearance', () => {
  it("garde le coin libre sur l'écran extérieur de l'iPhone Duo", () => {
    expect(topRightClearance({ os: 'ios', width: 466, height: 678, insetRight: 0 })).toBe(84);
  });

  it('ne réserve rien sur les autres écrans', () => {
    expect(topRightClearance({ os: 'ios', width: 390, height: 844, insetRight: 0 })).toBe(0);
    expect(topRightClearance({ os: 'ios', width: 626, height: 890, insetRight: 0 })).toBe(0);
    expect(topRightClearance({ os: 'android', width: 466, height: 678, insetRight: 0 })).toBe(0);
  });

  it('suit la marge annoncée par le téléphone quand il y en a une', () => {
    expect(topRightClearance({ os: 'ios', width: 466, height: 678, insetRight: 59 })).toBe(59);
  });
});

describe('statusCorner', () => {
  it("donne la taille de la pastille sur l'écran extérieur de l'iPhone Duo", () => {
    expect(statusCorner({ os: 'ios', width: 466, height: 678 })).toEqual({ width: 84, height: 164 });
  });

  it('ne réserve rien ailleurs', () => {
    expect(statusCorner({ os: 'ios', width: 390, height: 844 })).toEqual({ width: 0, height: 0 });
    expect(statusCorner({ os: 'ios', width: 626, height: 890 })).toEqual({ width: 0, height: 0 });
    expect(statusCorner({ os: 'android', width: 466, height: 678 })).toEqual({ width: 0, height: 0 });
  });
});

describe('maxMediaHeight', () => {
  it("laisse une photo verticale entière sur un iPhone ordinaire, et la raccourcit sur l'iPhone Duo", () => {
    // 9:16 dans une carte de 358 points de large : 636 points de haut.
    expect(maxMediaHeight(844)).toBeGreaterThanOrEqual(636);
    expect(maxMediaHeight(678)).toBeLessThan(600);
    // Duo : le nom, la photo et J'aime tiennent ensemble à l'écran.
    expect(maxMediaHeight(678, true)).toBeLessThanOrEqual(380);
  });
});
