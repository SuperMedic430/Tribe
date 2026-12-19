import { fr } from '../fr';

describe('fr.comments.likedBy', () => {
  it('nomme jusqu’à trois personnes, puis « d’autres », jamais un nombre', () => {
    expect(fr.comments.likedBy(['Alice'])).toBe('Aimé par Alice');
    expect(fr.comments.likedBy(['Alice', 'Bob'])).toBe('Aimé par Alice et Bob');
    expect(fr.comments.likedBy(['A', 'B', 'C'])).toBe('Aimé par A, B et C');
    expect(fr.comments.likedBy(['A', 'B', 'C', 'D'])).toBe('Aimé par A, B, C et d’autres');
  });
});
