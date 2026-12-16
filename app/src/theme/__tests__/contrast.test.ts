import { contrastRatio } from '../contrast';
import { themes } from '../theme';

// Le texte de Tribe doit rester très lisible, en clair comme en sombre.
// 4,5:1 est le minimum WCAG AA pour du texte ; on vise 7:1 (AAA) pour le texte principal.
describe.each(Object.values(themes))('contraste du thème $scheme', ({ colors }) => {
  it('texte principal : au moins 7:1 sur le fond et sur les cartes', () => {
    expect(contrastRatio(colors.text, colors.background)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(colors.text, colors.surface)).toBeGreaterThanOrEqual(7);
    expect(contrastRatio(colors.text, colors.surfaceSunken)).toBeGreaterThanOrEqual(7);
  });

  it('texte secondaire : au moins 4,5:1', () => {
    expect(contrastRatio(colors.textMuted, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.textMuted, colors.surface)).toBeGreaterThanOrEqual(4.5);
  });

  it('accent : lisible comme texte et comme fond de bouton', () => {
    expect(contrastRatio(colors.accent, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.onAccent, colors.accent)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('contrastRatio', () => {
  it('vaut 21 entre le noir et le blanc', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });
  it('refuse une couleur invalide', () => {
    expect(() => contrastRatio('rouge', '#FFFFFF')).toThrow();
  });
});
