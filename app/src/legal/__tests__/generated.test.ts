import { legalDocuments } from '../generated';

describe('textes légaux dans l’app', () => {
  it('contient les deux documents, avec un titre et du contenu', () => {
    for (const id of ['confidentialite', 'conditions'] as const) {
      const blocks = legalDocuments[id];
      expect(blocks[0]?.type).toBe('title');
      expect(blocks.length).toBeGreaterThan(20);
    }
  });

  it('ne laisse passer aucune mise en forme Markdown brute', () => {
    for (const blocks of Object.values(legalDocuments)) {
      for (const block of blocks) {
        const texts = block.type === 'row' ? [block.text, ...block.details] : [block.text];
        for (const text of texts) {
          expect(text).not.toMatch(/\*\*|\]\(|^#|^\|/);
        }
      }
    }
  });

  it('range les tableaux en fiches étiquetées', () => {
    const row = legalDocuments.confidentialite.find((block) => block.type === 'row');
    expect(row?.type === 'row' && row.details.every((detail) => detail.includes(' : '))).toBe(true);
  });
});
