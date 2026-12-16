// Tous les textes de l'app, au même endroit.
// Un écran n'écrit jamais un texte « en dur » : il le lit ici.

export const fr = {
  tabs: {
    home: 'Accueil',
    discover: 'Découverte',
    create: 'Créer',
    notifications: 'Notifications',
    profile: 'Mon profil',
  },
  create: {
    title: 'Créer une publication',
    photo: 'Photo',
    video: 'Vidéo',
    text: 'Texte',
    close: 'Fermer',
    soon: 'Bientôt',
  },
  home: {
    emptyTitle: 'Ta grotte est encore calme',
    emptyBody: 'Les publications de ta tribu apparaîtront ici, de la plus récente à la plus ancienne.',
  },
  discover: {
    title: 'Découverte',
    emptyTitle: 'Trouve les tiens',
    emptyBody:
      'Bientôt, tu pourras chercher des gens par leur nom d’utilisateur et les inviter dans ta tribu.',
  },
  notifications: {
    title: 'Notifications',
    emptyTitle: 'Rien de nouveau',
    emptyBody: 'Les demandes de lien, les J’aime et les commentaires arriveront ici.',
  },
  profile: {
    title: 'Mon profil',
    emptyTitle: 'Ta paroi t’attend',
    emptyBody: 'Bientôt, tu pourras créer ton compte et y peindre tes premières publications.',
  },
  notFound: {
    title: 'Cette page n’existe pas',
    back: 'Revenir à l’accueil',
  },
  errors: {
    configTitle: 'Configuration incomplète',
  },
} as const;
