// FICHIER GÉNÉRÉ par scripts/sync-legal.mjs à partir de docs/legal/. Ne pas modifier à la main.
// Pour changer un texte : modifier docs/legal/, puis lancer « npm run legal ».

export type LegalBlock =
  | { type: 'title' | 'heading' | 'p' | 'bullet' | 'note'; text: string }
  | { type: 'row'; text: string; details: string[] };

export type LegalDocumentId = 'confidentialite' | 'conditions';

export const legalDocuments: Record<LegalDocumentId, LegalBlock[]> = {
  "confidentialite": [
    {
      "type": "title",
      "text": "Politique de confidentialité de Tribu"
    },
    {
      "type": "note",
      "text": "Brouillon à faire valider par un juriste au Québec. Les passages marqués ⚖️ sont à confirmer. Voir README.md."
    },
    {
      "type": "p",
      "text": "Entrée en vigueur : 16 décembre 2026"
    },
    {
      "type": "p",
      "text": "Tribu est un réseau social à échelle humaine : ta tribu compte 200 personnes au maximum, et seules ces personnes voient ce que tu publies. On applique la même idée à tes données : on en collecte le moins possible, on ne les vend pas, on ne les loue pas, on ne les exploite pas commercialement, on ne fait pas de publicité et on ne te suit pas d'une app à l'autre."
    },
    {
      "type": "p",
      "text": "Cette politique explique quels renseignements personnels on collecte, pourquoi, où ils sont gardés, combien de temps, et comment exercer tes droits. Elle s'applique à l'application mobile Tribu et aux pages web qui s'y rattachent."
    },
    {
      "type": "heading",
      "text": "1. Qui est responsable de tes renseignements"
    },
    {
      "type": "p",
      "text": "Tribu est un projet personnel et non commercial, exploité par Jean-Christophe Roy, fondateur de Tribu, à titre personnel (particulier résidant au Québec) (« Tribu », « nous »)."
    },
    {
      "type": "p",
      "text": "Responsable de la protection des renseignements personnels : Jean-Christophe Roy, fondateur, confidentialite@matribuapp.com."
    },
    {
      "type": "p",
      "text": "Pour toute question sur cette politique ou sur tes renseignements, écris à cette adresse."
    },
    {
      "type": "heading",
      "text": "2. Ce qu'on collecte, et pourquoi"
    },
    {
      "type": "p",
      "text": "On ne collecte que ce dont une fonction de l'app a besoin. Tout est utilisé pour faire fonctionner Tribu, jamais pour de la publicité."
    },
    {
      "type": "row",
      "text": "Adresse courriel",
      "details": [
        "D'où il vient : Toi, à l'inscription, ou Apple si tu utilises « Se connecter avec Apple » (Apple peut nous donner une adresse relais qui cache la tienne)",
        "Pourquoi : Créer ton compte, te connecter (code de connexion), t'écrire au sujet de ton compte"
      ]
    },
    {
      "type": "row",
      "text": "Identifiant de connexion Apple (et Google, si cette option est ajoutée)",
      "details": [
        "D'où il vient : Apple ou Google, avec ton accord",
        "Pourquoi : Te connecter sans mot de passe"
      ]
    },
    {
      "type": "row",
      "text": "Profil : nom d'utilisateur, nom affiché, courte bio, photo de profil",
      "details": [
        "D'où il vient : Toi",
        "Pourquoi : Permettre à tes proches de te reconnaître et de te trouver"
      ]
    },
    {
      "type": "row",
      "text": "Ta tribu : tes liens, les demandes envoyées et reçues, les personnes que tu bloques",
      "details": [
        "D'où il vient : Ton utilisation de l'app",
        "Pourquoi : Appliquer la limite de 200 liens et décider qui voit quoi"
      ]
    },
    {
      "type": "row",
      "text": "Tes publications : textes, photos, vidéos (60 secondes au maximum) et leurs dimensions et durée",
      "details": [
        "D'où il vient : Toi",
        "Pourquoi : Les montrer à ta tribu"
      ]
    },
    {
      "type": "row",
      "text": "Tes J'aime et tes commentaires",
      "details": [
        "D'où il vient : Ton utilisation de l'app",
        "Pourquoi : Les montrer à l'auteur de la publication et à la tribu"
      ]
    },
    {
      "type": "row",
      "text": "Tes signalements (et la raison, si tu en donnes une)",
      "details": [
        "D'où il vient : Toi",
        "Pourquoi : Retirer le contenu qui ne respecte pas les règles"
      ]
    },
    {
      "type": "row",
      "text": "Jeton de notifications de ton téléphone",
      "details": [
        "D'où il vient : Ton téléphone, si tu acceptes les notifications",
        "Pourquoi : T'envoyer les notifications (demandes de lien, J'aime, commentaires)"
      ]
    },
    {
      "type": "row",
      "text": "Carnet de contacts (seulement si tu l'autorises)",
      "details": [
        "D'où il vient : Ton téléphone",
        "Pourquoi : T'aider à retrouver des proches déjà sur Tribu. Voir la section 4."
      ]
    },
    {
      "type": "row",
      "text": "Données techniques : adresse IP, type d'appareil, version de l'app, journaux d'erreurs du serveur",
      "details": [
        "D'où il vient : Automatique",
        "Pourquoi : Sécuriser le service, prévenir les abus, corriger les pannes"
      ]
    },
    {
      "type": "p",
      "text": "Santé de la tribu. Tribu calcule, à partir de tes J'aime et commentaires des 90 derniers jours, les membres de ta tribu avec qui tu échanges le moins, pour te proposer de faire de la place. Ce calcul se fait à la demande, n'est visible que par toi, n'affiche pas de chiffres et ne sert à rien d'autre. Ce n'est pas du profilage publicitaire."
    },
    {
      "type": "p",
      "text": "Ce qu'on ne collecte pas : ta position, ton numéro de téléphone (sauf s'il est dans le carnet d'un autre membre, sous forme hachée, voir la section 4), ton historique de navigation, des données de santé ou de paiement. Il n'y a ni publicité ni outil d'analyse qui suit les personnes, et aucun pistage entre les apps (pas d'IDFA ou d'identifiant publicitaire)."
    },
    {
      "type": "p",
      "text": "Photos. Avant l'envoi, l'app retire des photos les métadonnées de localisation (coordonnées GPS)."
    },
    {
      "type": "p",
      "text": "Mineurs. Tribu est réservée aux personnes de 18 ans et plus. On ne collecte pas sciemment de renseignements sur des personnes plus jeunes ; si on apprend qu'un compte appartient à une personne de moins de 18 ans, on le supprime."
    },
    {
      "type": "heading",
      "text": "3. Qui voit quoi dans l'app"
    },
    {
      "type": "bullet",
      "text": "Tes publications, médias et commentaires : toi et les membres de ta tribu, seulement. Tous les comptes sont privés ; il n'y a pas de publication publique."
    },
    {
      "type": "bullet",
      "text": "Ton profil de base (nom d'utilisateur, nom affiché, bio, photo) : les membres connectés de Tribu, pour qu'on puisse te trouver et t'envoyer une demande de lien."
    },
    {
      "type": "bullet",
      "text": "Tes J'aime : toi, et l'auteur de la publication. Personne ne voit le nombre de J'aime reçus par une publication, sauf son auteur."
    },
    {
      "type": "bullet",
      "text": "Une personne que tu bloques ne te voit plus, et tu ne la vois plus."
    },
    {
      "type": "p",
      "text": "Ces règles sont appliquées par la base de données elle-même, pas seulement par l'app."
    },
    {
      "type": "heading",
      "text": "4. Carnet de contacts"
    },
    {
      "type": "p",
      "text": "L'import des contacts est facultatif et demande ton accord explicite, dans l'app puis dans les réglages de ton téléphone."
    },
    {
      "type": "p",
      "text": "Si tu l'autorises, les numéros et courriels de ton carnet sont transformés sur ton téléphone en empreintes (hachage) avant l'envoi, seulement pour vérifier lesquels correspondent à des membres de Tribu. On ne garde pas ton carnet en clair, on ne contacte jamais les personnes qui s'y trouvent et on ne s'en sert pas pour autre chose. Tu peux retirer cette autorisation en tout temps dans les réglages de ton téléphone."
    },
    {
      "type": "p",
      "text": "⚖️ À valider : le hachage d'un numéro de téléphone reste un renseignement personnel ; préciser la durée de conservation des empreintes une fois la fonction programmée (étape 7)."
    },
    {
      "type": "heading",
      "text": "5. Avec qui on partage tes renseignements"
    },
    {
      "type": "p",
      "text": "On ne vend, ne loue ni n'exploite tes renseignements. On ne les partage pas à des fins publicitaires et on ne s'en sert pas pour entraîner des modèles d'intelligence artificielle."
    },
    {
      "type": "p",
      "text": "En créant un compte, tu autorises Tribu à conserver ce que tu publies (textes, photos, vidéos, commentaires) le temps nécessaire pour le montrer à ta tribu, jusqu'à ce que tu le supprimes ou que tu supprimes ton compte."
    },
    {
      "type": "p",
      "text": "On fait appel à quelques fournisseurs pour faire fonctionner Tribu. Ils agissent pour notre compte, n'ont accès qu'à ce dont ils ont besoin et sont liés par contrat à une protection équivalente à celle décrite ici."
    },
    {
      "type": "row",
      "text": "Supabase",
      "details": [
        "Rôle : Base de données, authentification, stockage des photos et vidéos",
        "Où sont les données : Canada (région Canada Central, à Montréal ; voir la section 6)"
      ]
    },
    {
      "type": "row",
      "text": "Apple",
      "details": [
        "Rôle : Connexion avec Apple, notifications sur iPhone (APNs), distribution de l'app",
        "Où sont les données : États-Unis et ailleurs"
      ]
    },
    {
      "type": "row",
      "text": "Google (si la connexion Google ou l'app Android est lancée)",
      "details": [
        "Rôle : Connexion avec Google, notifications sur Android (FCM), distribution de l'app",
        "Où sont les données : États-Unis et ailleurs"
      ]
    },
    {
      "type": "row",
      "text": "Expo",
      "details": [
        "Rôle : Acheminement des notifications",
        "Où sont les données : États-Unis"
      ]
    },
    {
      "type": "row",
      "text": "Resend",
      "details": [
        "Rôle : Envoi des codes de connexion par courriel (ton adresse courriel seulement)",
        "Où sont les données : États-Unis"
      ]
    },
    {
      "type": "p",
      "text": "On peut aussi communiquer des renseignements si la loi l'exige (par exemple une ordonnance d'un tribunal), pour protéger une personne en danger, ou en cas de vente ou de fusion de Tribu ; dans ce dernier cas, l'acquéreur reste lié par cette politique."
    },
    {
      "type": "heading",
      "text": "6. Où sont gardés tes renseignements"
    },
    {
      "type": "p",
      "text": "Ton compte, ton profil, tes publications, tes photos et tes vidéos sont hébergés au Canada, dans la région de Montréal, chez Supabase."
    },
    {
      "type": "p",
      "text": "Quelques renseignements sortent du Québec parce que le service en a besoin : ton adresse courriel, pour t'envoyer ton code de connexion, et l'identifiant de ton appareil, pour les notifications. Ils passent par les fournisseurs ci-dessus, aux États-Unis. Avant de les y communiquer, on a évalué les facteurs relatifs à la vie privée et vérifié qu'ils bénéficient d'une protection adéquate, comme l'exige la loi québécoise. Ils peuvent être accessibles aux autorités de ces pays selon leurs lois."
    },
    {
      "type": "p",
      "text": "⚖️ L'évaluation (EFVP) reste à faire pour les fournisseurs situés aux États-Unis (courriel, notifications). La base de données est au Canada depuis le 2026-12-16."
    },
    {
      "type": "heading",
      "text": "7. Combien de temps on les garde"
    },
    {
      "type": "row",
      "text": "Compte, profil, tribu, publications, J'aime, commentaires",
      "details": [
        "Durée : Tant que ton compte existe. Tu peux supprimer une publication ou un commentaire en tout temps."
      ]
    },
    {
      "type": "row",
      "text": "Contenu retiré à la suite de signalements",
      "details": [
        "Durée : Caché immédiatement, puis supprimé après 90 jours (délai pour faire appel ou répondre à une obligation légale)"
      ]
    },
    {
      "type": "row",
      "text": "Journaux techniques du serveur",
      "details": [
        "Durée : Au plus 90 jours ⚖️ (à vérifier selon le forfait Supabase)"
      ]
    },
    {
      "type": "row",
      "text": "Copies de sauvegarde",
      "details": [
        "Durée : Effacées automatiquement en au plus 30 jours ⚖️ (à vérifier selon le forfait Supabase)"
      ]
    },
    {
      "type": "p",
      "text": "Supprimer ton compte. Dans l'app : Mon profil > Réglages > Supprimer mon compte. La suppression est définitive : ton profil, tes liens, tes publications, tes photos et vidéos, tes J'aime, tes commentaires et tes signalements sont effacés de nos systèmes actifs, et disparaissent des copies de sauvegarde dans le délai indiqué ci-dessus. Tu peux aussi le demander sans l'app sur matribuapp.com/supprimer-compte ou en écrivant à soutien@matribuapp.com."
    },
    {
      "type": "heading",
      "text": "8. Comment on protège tes renseignements"
    },
    {
      "type": "bullet",
      "text": "Les échanges entre l'app et nos serveurs sont chiffrés (HTTPS)."
    },
    {
      "type": "bullet",
      "text": "Les règles d'accès (qui voit quoi, limite de 200 liens) sont appliquées par la base de données, pas seulement par l'app."
    },
    {
      "type": "bullet",
      "text": "Les photos et vidéos sont dans des espaces privés, accessibles par des liens temporaires."
    },
    {
      "type": "bullet",
      "text": "Ta session est gardée dans le trousseau sécurisé de ton téléphone."
    },
    {
      "type": "bullet",
      "text": "Seules les personnes de l'équipe qui en ont besoin peuvent accéder à la base, et chaque modification passe par une revue."
    },
    {
      "type": "p",
      "text": "Aucune mesure n'est parfaite. En cas d'incident de confidentialité qui présente un risque de préjudice sérieux, on avise les personnes concernées et la Commission d'accès à l'information du Québec (et le Commissariat à la protection de la vie privée du Canada, s'il y a lieu), et on tient un registre de ces incidents."
    },
    {
      "type": "heading",
      "text": "9. Tes droits"
    },
    {
      "type": "p",
      "text": "Tu peux en tout temps :"
    },
    {
      "type": "bullet",
      "text": "accéder aux renseignements qu'on détient sur toi ;"
    },
    {
      "type": "bullet",
      "text": "les faire corriger s'ils sont inexacts ou incomplets (la plupart se modifient directement dans l'app) ;"
    },
    {
      "type": "bullet",
      "text": "retirer ton consentement (par exemple aux notifications ou aux contacts, dans les réglages du téléphone), sachant que certaines fonctions ne marcheront plus ;"
    },
    {
      "type": "bullet",
      "text": "les faire supprimer, en supprimant ton compte ;"
    },
    {
      "type": "bullet",
      "text": "obtenir une copie de tes renseignements dans un format technologique structuré et couramment utilisé (portabilité) ;"
    },
    {
      "type": "bullet",
      "text": "demander qu'on cesse de diffuser un renseignement te concernant ou qu'on désindexe un hyperlien, dans les cas prévus par la loi."
    },
    {
      "type": "p",
      "text": "Écris à confidentialite@matribuapp.com. On peut te demander de confirmer ton identité. On répond dans les 30 jours."
    },
    {
      "type": "p",
      "text": "Si tu n'es pas satisfait de notre réponse, tu peux porter plainte auprès de la Commission d'accès à l'information du Québec (cai.gouv.qc.ca) ou, si tu habites ailleurs au Canada, du Commissariat à la protection de la vie privée du Canada (priv.gc.ca)."
    },
    {
      "type": "p",
      "text": "⚖️ Si l'app est offerte hors du Canada (ex. en Europe ou en Californie), d'autres lois s'appliquent (RGPD, CCPA) : limiter la distribution au Canada au départ, ou adapter cette section."
    },
    {
      "type": "heading",
      "text": "10. Témoins et technologies de suivi"
    },
    {
      "type": "p",
      "text": "L'app n'utilise pas de témoins (cookies) publicitaires ni de technologie de pistage. Elle garde seulement sur ton téléphone ce qu'il faut pour te garder connecté et retenir tes préférences d'affichage."
    },
    {
      "type": "heading",
      "text": "11. Changements à cette politique"
    },
    {
      "type": "p",
      "text": "Si on modifie cette politique de façon importante, on t'en avise dans l'app avant que le changement s'applique. La date en haut de la page indique la dernière version."
    },
    {
      "type": "heading",
      "text": "12. Nous joindre"
    },
    {
      "type": "p",
      "text": "Jean-Christophe Roy, fondateur de Tribu Responsable de la protection des renseignements personnels confidentialite@matribuapp.com Soutien : soutien@matribuapp.com Site : matribuapp.com"
    }
  ],
  "conditions": [
    {
      "type": "title",
      "text": "Conditions d'utilisation de Tribu"
    },
    {
      "type": "note",
      "text": "Brouillon à faire valider par un juriste au Québec. Les passages marqués ⚖️ sont à confirmer. Voir README.md."
    },
    {
      "type": "p",
      "text": "Entrée en vigueur : 16 décembre 2026 · Dernière mise à jour : 19 décembre 2026"
    },
    {
      "type": "p",
      "text": "Bienvenue dans Tribu. Ces conditions forment une entente entre toi et Jean-Christophe Roy, fondateur de Tribu, à titre personnel (particulier résidant au Québec), qui exploite Tribu comme projet personnel et non commercial (« Tribu », « nous »). En créant un compte, tu les acceptes, ainsi que notre politique de confidentialité. Si tu ne les acceptes pas, n'utilise pas Tribu."
    },
    {
      "type": "heading",
      "text": "1. L'esprit de Tribu"
    },
    {
      "type": "p",
      "text": "Tribu est un réseau social à échelle humaine : des liens réels, entre de vraies personnes, sans algorithme et sans contenu fabriqué. Ces conditions existent pour protéger cet esprit."
    },
    {
      "type": "heading",
      "text": "2. Qui peut utiliser Tribu"
    },
    {
      "type": "bullet",
      "text": "Tu dois avoir 18 ans ou plus."
    },
    {
      "type": "bullet",
      "text": "Tu dois être une personne réelle. Un compte par personne. Pas de compte d'entreprise, de marque, de robot ou de personnage."
    },
    {
      "type": "bullet",
      "text": "Tu ne dois pas te faire passer pour quelqu'un d'autre."
    },
    {
      "type": "bullet",
      "text": "Tu ne peux pas utiliser Tribu si on a déjà fermé ton compte pour un manquement grave à ces conditions."
    },
    {
      "type": "heading",
      "text": "3. Ton compte"
    },
    {
      "type": "bullet",
      "text": "Tu es responsable de ce qui se passe sur ton compte. Garde l'accès à ton courriel et à ton téléphone en sécurité."
    },
    {
      "type": "bullet",
      "text": "Ton nom d'utilisateur ne doit pas imiter une autre personne ni être offensant."
    },
    {
      "type": "bullet",
      "text": "Tu peux supprimer ton compte en tout temps dans l'app (Mon profil > Réglages > Supprimer mon compte). La suppression est définitive."
    },
    {
      "type": "heading",
      "text": "4. Les règles de la tribu"
    },
    {
      "type": "bullet",
      "text": "Liens mutuels. Un lien existe seulement si les deux personnes l'acceptent. Tu peux retirer un lien ou refuser une demande sans que l'autre personne en soit avisée."
    },
    {
      "type": "bullet",
      "text": "200 liens au maximum. Pour ajouter quelqu'un quand ta tribu est pleine, tu dois d'abord en retirer un autre."
    },
    {
      "type": "bullet",
      "text": "Comptes privés. Ce que tu publies n'est visible que par toi et ta tribu. Tribu ne rend jamais une publication publique."
    },
    {
      "type": "bullet",
      "text": "Fil chronologique. Ton fil montre les publications de ta tribu, de la plus récente à la plus ancienne. Tribu ne recommande pas de contenu."
    },
    {
      "type": "bullet",
      "text": "Compteurs cachés. Seul l'auteur d'une publication voit qui l'a aimée."
    },
    {
      "type": "p",
      "text": "Les membres de ta tribu peuvent voir, et techniquement capturer, ce que tu partages avec eux. Ne publie rien que tu ne voudrais pas voir circuler."
    },
    {
      "type": "heading",
      "text": "5. Ce que tu publies"
    },
    {
      "type": "p",
      "text": "Formats. Une publication contient du texte, des photos ou des vidéos (10 au maximum). Chaque vidéo dure 60 secondes au maximum, qu'elle soit filmée dans l'app ou importée de ta galerie."
    },
    {
      "type": "p",
      "text": "Tes droits. Tu restes propriétaire de ce que tu publies. En publiant, tu autorises Tribu à le conserver et à l'afficher à ta tribu, comme décrit ci-dessous. Tribu ne vend pas, ne loue pas et n'exploite pas commercialement ton contenu ni tes renseignements. Tu nous accordes seulement une licence non exclusive, gratuite et mondiale pour héberger, stocker, reproduire et afficher ton contenu dans le but unique de le montrer aux personnes que tu as choisies (ta tribu) et de faire fonctionner Tribu. Cette licence prend fin quand tu supprimes le contenu ou ton compte, sous réserve des délais de suppression des copies de sauvegarde indiqués dans la politique de confidentialité. On n'utilise pas ton contenu pour de la publicité ni pour entraîner des modèles d'intelligence artificielle."
    },
    {
      "type": "p",
      "text": "Les droits sur Tribu. L'app Tribu, son code, son nom, son logo, ses icônes, ses illustrations et ses textes appartiennent à Jean-Christophe Roy (© 2026 Jean-Christophe Roy, tous droits réservés). Ces conditions te donnent seulement le droit personnel, gratuit, non exclusif et révocable d'utiliser l'app pour ton usage personnel. Tu ne peux pas copier, modifier, revendre ni réutiliser l'app ou ses éléments de marque sans autorisation écrite. Tes publications, elles, restent à toi, comme décrit ci-dessus."
    },
    {
      "type": "p",
      "text": "Tes responsabilités. Tu dois avoir le droit de publier ce que tu publies, y compris l'accord des personnes reconnaissables sur tes photos et vidéos lorsque la loi l'exige."
    },
    {
      "type": "heading",
      "text": "6. Contenu généré par intelligence artificielle : interdit"
    },
    {
      "type": "p",
      "text": "Tribu est faite pour de vrais moments entre de vraies personnes. Il est interdit de publier :"
    },
    {
      "type": "bullet",
      "text": "une image, une vidéo ou un son créé ou transformé de façon substantielle par un outil d'intelligence artificielle générative (ex. génération d'image, remplacement de visage, voix synthétique, ajout ou retrait de personnes ou d'objets) ;"
    },
    {
      "type": "bullet",
      "text": "un texte rédigé par une IA et présenté comme le tien ;"
    },
    {
      "type": "bullet",
      "text": "un compte animé par un robot ou un agent automatisé."
    },
    {
      "type": "p",
      "text": "Restent permis : les retouches simples (recadrage, luminosité, filtres de couleur), le traitement automatique fait par l'appareil photo du téléphone, et la correction orthographique."
    },
    {
      "type": "p",
      "text": "Un contenu généré par IA peut être signalé et retiré comme tout autre contenu interdit. ⚖️ Le mécanisme de détection reste à définir ; pour l'instant, l'application repose sur les signalements."
    },
    {
      "type": "heading",
      "text": "7. Ce qui est interdit"
    },
    {
      "type": "p",
      "text": "Il est interdit d'utiliser Tribu pour :"
    },
    {
      "type": "bullet",
      "text": "publier du contenu illégal, ou en faire la promotion ;"
    },
    {
      "type": "bullet",
      "text": "publier toute forme d'exploitation ou de sexualisation de mineurs (signalée aux autorités) ;"
    },
    {
      "type": "bullet",
      "text": "publier des images intimes d'une personne sans son consentement ;"
    },
    {
      "type": "bullet",
      "text": "publier de la pornographie ou de la nudité explicite ;"
    },
    {
      "type": "bullet",
      "text": "harceler, intimider, menacer ou humilier une personne ;"
    },
    {
      "type": "bullet",
      "text": "inciter à la haine ou à la violence contre une personne ou un groupe en raison de son origine, sa religion, son genre, son orientation sexuelle, un handicap ou toute autre caractéristique protégée ;"
    },
    {
      "type": "bullet",
      "text": "encourager l'automutilation ou le suicide ;"
    },
    {
      "type": "bullet",
      "text": "publier les renseignements personnels d'une autre personne sans son accord ;"
    },
    {
      "type": "bullet",
      "text": "violer les droits d'auteur ou les marques d'autrui ;"
    },
    {
      "type": "bullet",
      "text": "envoyer du pourriel, de la publicité non sollicitée ou des arnaques ;"
    },
    {
      "type": "bullet",
      "text": "créer des comptes en série, automatiser l'utilisation de l'app ou collecter des données d'autres membres ;"
    },
    {
      "type": "bullet",
      "text": "contourner les règles de la tribu (limite de 200 liens, comptes privés, blocages) ou les mesures de sécurité de Tribu, ou tenter d'accéder à des données qui ne te sont pas destinées."
    },
    {
      "type": "heading",
      "text": "8. Signalements et retrait automatique"
    },
    {
      "type": "p",
      "text": "La tribu s'autogère."
    },
    {
      "type": "bullet",
      "text": "Signaler. Tu peux signaler une publication ou un commentaire que tu vois. Ton signalement reste confidentiel."
    },
    {
      "type": "bullet",
      "text": "Retrait automatique. Quand un contenu reçoit un certain nombre de signalements de personnes différentes, il est retiré automatiquement, sans examen préalable. Le seuil est fixé par Tribu et peut changer."
    },
    {
      "type": "bullet",
      "text": "Bloquer. Tu peux bloquer une personne : le lien est coupé et vous ne vous voyez plus."
    },
    {
      "type": "bullet",
      "text": "Cas graves. Pour un contenu illégal, l'exploitation d'un enfant, une image intime partagée sans consentement ou une menace, écris aussi à soutien@matribuapp.com. On traite ces demandes rapidement et on peut retirer le contenu et fermer le compte sans attendre le seuil de signalements. Si une personne est en danger immédiat, appelle le 911."
    },
    {
      "type": "bullet",
      "text": "Appel. Si ton contenu a été retiré et que tu crois que c'est une erreur, écris à soutien@matribuapp.com dans les 90 jours. ⚖️ Délai de réponse à préciser."
    },
    {
      "type": "p",
      "text": "Signaler de mauvaise foi, en groupe, pour faire taire quelqu'un est un manquement à ces conditions."
    },
    {
      "type": "heading",
      "text": "9. Suspension et fermeture de compte"
    },
    {
      "type": "p",
      "text": "On peut retirer un contenu, suspendre ou fermer un compte qui ne respecte pas ces conditions ou la loi, ou qui met en danger d'autres personnes ou Tribu. Sauf urgence ou interdiction légale, on t'explique pourquoi. Tu peux contester par courriel à soutien@matribuapp.com."
    },
    {
      "type": "heading",
      "text": "10. Le service"
    },
    {
      "type": "bullet",
      "text": "Tribu est gratuite pour l'instant. Si une partie devient payante, on te le dira clairement avant, et rien ne te sera facturé sans ton accord."
    },
    {
      "type": "bullet",
      "text": "Tribu est un projet en développement. Des fonctions peuvent changer, être ajoutées ou retirées. On fait de notre mieux pour que l'app soit disponible et sécuritaire, sans pouvoir garantir qu'elle sera toujours sans panne ni erreur."
    },
    {
      "type": "bullet",
      "text": "On peut cesser d'offrir Tribu. Dans ce cas, on t'avise au moins 30 jours avant, pour que tu puisses récupérer une copie de tes données."
    },
    {
      "type": "heading",
      "text": "11. Responsabilité"
    },
    {
      "type": "p",
      "text": "⚖️ Section rédigée pour limiter la responsabilité autant que le droit québécois le permet. À faire valider par un juriste."
    },
    {
      "type": "p",
      "text": "Un service gratuit, offert tel quel. Tribu est un projet personnel, gratuit et en développement. Dans toute la mesure permise par la loi, l'app est fournie « telle quelle » et « selon sa disponibilité », sans garantie d'aucune sorte : ni qu'elle fonctionnera sans interruption ou sans erreur, ni que ton contenu sera conservé sans perte. Garde une copie de ce qui compte pour toi."
    },
    {
      "type": "p",
      "text": "Ton contenu et celui des autres. Chaque membre est seul responsable de ce qu'il publie. Tribu n'examine pas le contenu avant sa publication et n'est pas responsable du contenu, des propos ou du comportement des membres, en ligne ou hors ligne."
    },
    {
      "type": "p",
      "text": "Limites. Dans toute la mesure permise par la loi, Tribu et son exploitant ne sont pas responsables :"
    },
    {
      "type": "bullet",
      "text": "des dommages indirects, accessoires ou consécutifs (par exemple une perte de données, de revenus ou d'occasions) ;"
    },
    {
      "type": "bullet",
      "text": "d'un préjudice causé par un autre membre, par un fournisseur (hébergement, courriel, notifications) ou par un événement hors de notre contrôle (panne, attaque informatique, force majeure)."
    },
    {
      "type": "p",
      "text": "Dans les autres cas, la responsabilité totale de Tribu envers toi, pour toute cause, est limitée à 50 $."
    },
    {
      "type": "p",
      "text": "Ce que ces limites ne peuvent pas exclure. La loi québécoise interdit d'exclure ou de limiter la responsabilité :"
    },
    {
      "type": "bullet",
      "text": "pour un préjudice corporel ou moral causé à une personne ;"
    },
    {
      "type": "bullet",
      "text": "pour un préjudice matériel causé par une faute intentionnelle ou une faute lourde ;"
    },
    {
      "type": "bullet",
      "text": "pour les droits que la Loi sur la protection du consommateur accorde, lorsqu'elle s'applique."
    },
    {
      "type": "p",
      "text": "Ces limites ne s'appliquent donc jamais dans ces cas."
    },
    {
      "type": "p",
      "text": "Ta responsabilité. Si tu enfreins ces conditions ou la loi, par exemple en publiant le contenu d'une autre personne sans son accord, tu es responsable des conséquences et tu acceptes d'indemniser Tribu et son exploitant des réclamations de tiers qui en découlent, dans la mesure permise par la loi."
    },
    {
      "type": "heading",
      "text": "12. Apple et Google"
    },
    {
      "type": "p",
      "text": "Ces conditions sont conclues entre toi et Tribu, pas avec Apple ou Google."
    },
    {
      "type": "p",
      "text": "Publication sur l'App Store. Sur l'App Store, Tribu est publiée par l'entremise du compte développeur Apple de 9080-9351 Québec inc., dont le nom peut apparaître comme vendeur. Cette société agit seulement comme distributeur technique : elle n'exploite pas Tribu, n'est pas partie à ces conditions et n'acquiert aucun droit sur l'app ni sur ton contenu. Ces conditions continuent de s'appliquer si l'app est un jour transférée à un autre compte développeur ou à une société créée pour l'exploiter ; on t'en avise alors dans l'app."
    },
    {
      "type": "p",
      "text": "Apple et Google ne sont pas responsables de l'app ni de son contenu, et n'ont aucune obligation de soutien à son égard. Tu dois aussi respecter les conditions de l'App Store ou de Google Play. Apple et ses filiales sont des tiers bénéficiaires de ces conditions et peuvent les faire respecter à ton égard."
    },
    {
      "type": "p",
      "text": "⚖️ Si ces conditions remplacent le contrat de licence standard d'Apple (EULA), vérifier qu'elles reprennent les « termes minimaux » exigés par Apple. Plus simple : garder le contrat de licence standard d'Apple et présenter ce texte comme les conditions du service."
    },
    {
      "type": "heading",
      "text": "13. Changements à ces conditions"
    },
    {
      "type": "p",
      "text": "Si on modifie ces conditions de façon importante, on t'en avise dans l'app au moins 30 jours avant. Si tu n'es pas d'accord, tu peux supprimer ton compte. Si tu continues d'utiliser Tribu après l'entrée en vigueur, les nouvelles conditions s'appliquent."
    },
    {
      "type": "heading",
      "text": "14. Loi applicable"
    },
    {
      "type": "p",
      "text": "Ces conditions sont régies par les lois du Québec et les lois du Canada qui s'y appliquent. Tout litige relève des tribunaux du Québec, sous réserve des droits que la loi accorde au consommateur de s'adresser au tribunal de son domicile."
    },
    {
      "type": "p",
      "text": "Ces conditions sont rédigées en français."
    },
    {
      "type": "heading",
      "text": "15. Nous joindre"
    },
    {
      "type": "p",
      "text": "Jean-Christophe Roy, fondateur de Tribu Soutien : soutien@matribuapp.com Vie privée : confidentialite@matribuapp.com Site : matribuapp.com"
    }
  ]
};
