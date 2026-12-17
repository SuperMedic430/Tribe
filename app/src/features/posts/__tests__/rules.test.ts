import {
  bodyLength,
  canComment,
  draftProblem,
  fitWithin,
  photoFrameCrop,
  freeSlot,
  isComposeKind,
  MAX_VIDEO_BYTES,
  mediaContentType,
  mediaPath,
  moveItem,
  type DraftMedia,
} from '../rules';

const photo = (slot: number): DraftMedia => ({
  slot,
  kind: 'image',
  uri: `file:///p${slot}.jpg`,
  width: 100,
  height: 100,
});
const video = (seconds: number, extra: Partial<DraftMedia> = {}): DraftMedia => ({
  slot: 0,
  kind: 'video',
  uri: 'file:///v.mp4',
  width: 720,
  height: 1280,
  durationSeconds: seconds,
  ...extra,
});

describe('draftProblem', () => {
  it('refuse un texte vide ou fait seulement d’espaces', () => {
    expect(draftProblem('text', '', [])).toBe('empty');
    expect(draftProblem('text', '   \n ', [])).toBe('empty');
    expect(draftProblem('text', 'Bonjour', [])).toBeNull();
  });

  it('accepte 2000 caractères, pas 2001 (les émojis comptent pour un)', () => {
    expect(draftProblem('text', 'a'.repeat(2000), [])).toBeNull();
    expect(draftProblem('text', 'a'.repeat(2001), [])).toBe('tooLong');
    expect(bodyLength('👋🏽'.repeat(2))).toBe(4);
    expect(draftProblem('photo', 'a'.repeat(2001), [photo(0)])).toBe('tooLong');
  });

  it('demande au moins une photo, sans légende obligatoire, et 10 au plus', () => {
    expect(draftProblem('photo', 'une légende', [])).toBe('empty');
    expect(draftProblem('photo', '', [photo(0)])).toBeNull();
    expect(
      draftProblem(
        'photo',
        '',
        Array.from({ length: 10 }, (_, slot) => photo(slot)),
      ),
    ).toBeNull();
    expect(
      draftProblem(
        'photo',
        '',
        Array.from({ length: 11 }, (_, slot) => photo(slot)),
      ),
    ).toBe('tooManyPhotos');
  });

  it('accepte une vidéo de 60 secondes (avec l’arrondi), refuse au-delà', () => {
    expect(draftProblem('video', '', [])).toBe('empty');
    expect(draftProblem('video', '', [video(60)])).toBeNull();
    expect(draftProblem('video', '', [video(60.8)])).toBeNull();
    expect(draftProblem('video', '', [video(61.5)])).toBe('videoTooLong');
  });

  it('attend de connaître la durée d’une vidéo avant de la laisser partir', () => {
    expect(draftProblem('video', '', [video(0)])).toBe('videoUnreadable');
    expect(draftProblem('video', '', [{ ...video(1), durationSeconds: undefined }])).toBe('videoUnreadable');
  });

  it('refuse une vidéo de plus de 100 Mo', () => {
    expect(draftProblem('video', '', [video(30, { fileSize: MAX_VIDEO_BYTES })])).toBeNull();
    expect(draftProblem('video', '', [video(30, { fileSize: MAX_VIDEO_BYTES + 1 })])).toBe('videoTooHeavy');
  });
});

describe('fitWithin', () => {
  it('réduit le plus grand côté en gardant les proportions', () => {
    expect(fitWithin(4032, 3024, 2048)).toEqual({ width: 2048, height: 1536 });
    expect(fitWithin(3024, 4032, 2048)).toEqual({ width: 1536, height: 2048 });
  });

  it('n’agrandit jamais une petite image', () => {
    expect(fitWithin(800, 600, 2048)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(0, 0, 2048)).toEqual({ width: 0, height: 0 });
  });
});

describe('freeSlot', () => {
  it('donne le premier numéro libre, y compris un numéro libéré', () => {
    expect(freeSlot([])).toBe(0);
    expect(freeSlot([photo(0), photo(1)])).toBe(2);
    expect(freeSlot([photo(0), photo(2)])).toBe(1);
  });

  it('ne donne plus rien après 10 médias', () => {
    expect(freeSlot(Array.from({ length: 10 }, (_, slot) => photo(slot)))).toBeNull();
  });
});

describe('chemin et type des fichiers', () => {
  it('range chaque fichier sous mon dossier et celui de la publication', () => {
    expect(mediaPath('moi', 'post', photo(3))).toBe('moi/post/3.jpg');
    expect(mediaPath('moi', 'post', video(10))).toBe('moi/post/0.mp4');
    expect(mediaPath('moi', 'post', video(10, { mimeType: 'video/quicktime' }))).toBe('moi/post/0.mov');
    expect(mediaPath('moi', 'post', video(10, { uri: 'file:///clip.MOV' }))).toBe('moi/post/0.mov');
  });

  it('annonce le bon type de fichier', () => {
    expect(mediaContentType(photo(0))).toBe('image/jpeg');
    expect(mediaContentType(video(10))).toBe('video/mp4');
    expect(mediaContentType(video(10, { mimeType: 'video/quicktime' }))).toBe('video/quicktime');
  });
});

describe('isComposeKind', () => {
  it('ne reconnaît que les trois types du menu', () => {
    expect(isComposeKind('photo')).toBe(true);
    expect(isComposeKind('video')).toBe(true);
    expect(isComposeKind('text')).toBe(true);
    expect(isComposeKind('story')).toBe(false);
    expect(isComposeKind(undefined)).toBe(false);
  });
});

describe('canComment', () => {
  it('demande un vrai texte de 1000 caractères au plus', () => {
    expect(canComment('')).toBe(false);
    expect(canComment('   ')).toBe(false);
    expect(canComment('Beau !')).toBe(true);
    expect(canComment('a'.repeat(1000))).toBe(true);
    expect(canComment('a'.repeat(1001))).toBe(false);
  });
});

describe('photoFrameCrop', () => {
  it('garde une photo déjà en 3:4 ou 4:3', () => {
    expect(photoFrameCrop(3024, 4032)).toBeNull();
    expect(photoFrameCrop(4032, 3024)).toBeNull();
  });
  it('recadre au centre une photo debout trop haute en 3:4', () => {
    expect(photoFrameCrop(1080, 1920)).toEqual({ originX: 0, originY: 240, width: 1080, height: 1440 });
  });
  it('recadre au centre une photo couchée trop large en 4:3', () => {
    expect(photoFrameCrop(1920, 1080)).toEqual({ originX: 240, originY: 0, width: 1440, height: 1080 });
  });
  it('ignore une image vide', () => {
    expect(photoFrameCrop(0, 0)).toBeNull();
  });
});

describe('moveItem', () => {
  it('déplace une photo vers la droite ou la gauche', () => {
    expect(moveItem(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(moveItem(['a', 'b', 'c', 'd'], 3, 1)).toEqual(['a', 'd', 'b', 'c']);
  });

  it('reste dans la liste et ne touche pas à l’original', () => {
    const items = ['a', 'b', 'c'];
    expect(moveItem(items, 1, 10)).toEqual(['a', 'c', 'b']);
    expect(moveItem(items, 1, -4)).toEqual(['b', 'a', 'c']);
    expect(moveItem(items, 7, 0)).toEqual(['a', 'b', 'c']);
    expect(items).toEqual(['a', 'b', 'c']);
  });
});
