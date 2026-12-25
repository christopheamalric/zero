# Zero

Application iOS minimaliste pour tenir une semaine sans banque, sans carte ni appli après une cyberattaque ou une panne. 100 % hors ligne, aucune donnée collectée.

- **Préparer** : 14 gestes adaptés à la France et le calcul du liquide à garder.
- **Fiche** : les numéros utiles du foyer.
- **Ça arrive** : conduite à tenir heure par heure, journal horodaté, marche à suivre si de l'argent disparaît.
- **Papier** : impression ou PDF de la fiche, rappel tous les trois mois.

## Développer

```bash
npm install
npx expo start
```

## Publier sur TestFlight

Le workflow `.github/workflows/ios-testflight.yml` se lance à chaque push sur la branche `release`. Il construit et envoie l'app sur un runner macOS de GitHub. Secrets à créer dans le dépôt :

| Secret | Contenu |
| --- | --- |
| `APPLE_TEAM_ID` | Identifiant d'équipe Apple (10 caractères) |
| `ASC_KEY_ID` | ID de la clé API App Store Connect |
| `ASC_ISSUER_ID` | Issuer ID des clés API |
| `ASC_KEY_P8` | Contenu complet du fichier `AuthKey_XXXX.p8` (lignes BEGIN et END comprises) |

L'app doit exister dans App Store Connect avec l'identifiant `fr.zero.blackout`.

## Contenu

Sources : guide Tous responsables (gouvernement, 2025), Banque de France, cybermalveillance.gouv.fr, guide Mavros Research (déc. 2026). Informations générales, pas un conseil juridique ou financier.

## Droits

Code visible pour transparence. Aucune licence n'est accordée : tous droits réservés.
