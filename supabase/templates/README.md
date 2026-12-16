# Modèles de courriel (Supabase Auth)

Ces deux fichiers sont la source des courriels envoyés par Supabase. Ils ne se déploient pas tout seuls : après une modification, coller le contenu dans le tableau de bord, Authentication > Emails > Templates.

| Fichier | Modèle Supabase | Sujet |
| --- | --- | --- |
| `code-de-connexion.html` | Magic link or OTP | Ton code Tribu : {{ .Token }} |
| `confirmation-inscription.html` | Confirm sign up | Ton code Tribu : {{ .Token }} |

Style : une paroi de grotte peinte (`design/brand/courriel/paroi.jpg`), le logo Tribu et le code `{{ .Token }}` peint à l'ocre rouge, avec la tribu autour du feu (`design/brand/courriel/tribu-feu.png`). Jamais de lien de connexion ; styles en ligne et tableau pour les clients courriel. La police au pinceau (Caveat Brush) ne charge que dans certains clients (Apple Mail) : ailleurs, Marker Felt ou une police de repli. Les images sont servies par le dépôt public ; les déplacer sur matribuapp.com plus tard. Sujet conseillé : « Ton code Tribu : {{ .Token }} ».
