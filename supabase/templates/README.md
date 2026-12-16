# Modèles de courriel (Supabase Auth)

Ces deux fichiers sont la source des courriels envoyés par Supabase. Ils ne se déploient pas tout seuls : après une modification, coller le contenu dans le tableau de bord, Authentication > Emails > Templates.

| Fichier | Modèle Supabase | Sujet |
| --- | --- | --- |
| `code-de-connexion.html` | Magic link or OTP | Ton code de connexion Tribu |
| `confirmation-inscription.html` | Confirm sign up | Ton code de connexion Tribu |

Règles : couleurs et symbole du kit de marque (`design/brand/`), code `{{ .Token }}` en gros, jamais de lien de connexion, styles en ligne et tableau pour les clients courriel. Le symbole est une image PNG servie par le dépôt public ; la remplacer par une adresse sur matribuapp.com quand le site sera en ligne.
