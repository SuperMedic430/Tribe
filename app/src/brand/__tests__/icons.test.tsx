import { render } from '@testing-library/react-native';

import { icons } from '../generated/icons';

describe('icônes de marque', () => {
  it('fournit les 20 icônes du kit', () => {
    expect(Object.keys(icons)).toHaveLength(20);
  });

  it('garde les dimensions des formes (la main de « Mon profil »)', async () => {
    const view = await render(<icons.moi color="#1F1A17" />);
    expect(JSON.stringify(view.toJSON())).toContain('"width":"48"');
  });

  it.each(Object.entries(icons))('%s s’affiche', async (_name, Icon) => {
    const view = await render(<Icon color="#1F1A17" label="icône" />);
    expect(view.toJSON()).not.toBeNull();
  });
});
