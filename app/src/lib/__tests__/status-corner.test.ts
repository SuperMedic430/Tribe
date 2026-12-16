import { topRightClearance } from '../status-corner';

describe('topRightClearance', () => {
  it("garde le coin libre sur l'écran extérieur de l'iPhone Duo", () => {
    expect(topRightClearance({ os: 'ios', width: 466, height: 678, insetRight: 0 })).toBe(80);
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
