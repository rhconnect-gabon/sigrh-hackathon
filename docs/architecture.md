# Architecture de RHConnect Gabon

## Vue d'ensemble

```mermaid
flowchart LR
  T[Téléphone / navigateur<br/>PWA] -->|HTTPS| H[Firebase Hosting]
  T -->|connexion| A[Firebase Authentication]
  T -->|lecture / écriture<br/>filtrées par les règles| F[(Firestore)]
  R[firestore.rules] -.contrôle.-> F
```

Le navigateur parle directement à Firebase. Aucune logique serveur : la sécurité repose sur les règles Firestore.

## Parcours de démonstration

```mermaid
flowchart TD
  C[Candidature ou inscription] --> S[Suivi public par numéro]
  C --> RH[Espace RH : examen]
  RH -->|validée| AG[Dossier agent + matricule]
  RH -->|rejetée avec motif| X[Fin]
  AG --> D[Demande : avancement, mutation, retraite]
  D --> RH2[Traitement RH : validée ou rejetée]
  RH2 --> AT[Attestation enregistrée]
  AT --> Q[Vérification publique par QR]
  C & RH & D & AT --> J[(Journal d'audit)]
```

## Statuts

| Objet | Statuts |
| --- | --- |
| Candidature, inscription | `soumise`, `validée`, `rejetée` |
| Demande (avancement, mutation, retraite) | `soumise`, `validée`, `rejetée` (décision RH ou administrateur) |
| Agent | situation : active, `retraité`, `archivé` |

## Modèle de données Firestore

| Collection | Rôle | Accès |
| --- | --- | --- |
| `utilisateurs` | email et rôle d'un compte | lecture : soi-même ou staff ; création : soi-même, rôle forcé à `agent` ; rôle modifiable par l'administrateur |
| `agents` | matricule, état civil, grade, catégorie, direction, retraite | lecture : staff ou l'agent concerné ; écriture : staff |
| `demandes` | avancement, mutation, retraite | création par l'agent (champs et types contrôlés) ; décision par le staff |
| `candidatures` | candidatures publiques | création publique validée ; lecture et décision : staff |
| `inscriptions` | inscriptions de fonctionnaires (ministère — secteur) | création publique validée ; lecture et décision : staff |
| `suivi` | statut public d'un dossier | lecture unitaire publique ; écriture : staff |
| `documents` | attestations vérifiables | lecture unitaire publique ; création : staff |
| `messages` | communications ciblées (tous, matricule, catégorie) | lecture selon la cible ; création : staff |
| `bibliotheque`, `fichiers` | documents officiels et pièces (base64) | lecture selon les catégories ciblées ; écriture : staff |
| `parametres` | réglages (catégories, âge de retraite, formulaires) | lecture publique ; écriture : administrateur |
| `journal` | audit : auteur, action, objet, date | **création et lecture : staff ; jamais modifié ni supprimé** |

*staff* = rôles `rh` et `admin`.

## Principes de sécurité

1. **Moindre privilège** : un agent n'accède qu'à son dossier et à ses demandes.
2. **Pas d'escalade de rôle** : tout compte naît `agent`.
3. **Validation côté règles** : liste de champs autorisée, types, tailles maximales, statut initial imposé, horodatage serveur.
4. **Pas d'énumération publique** : `suivi` et `documents` n'autorisent que la lecture d'un document dont on connaît l'identifiant.
5. **Journal infalsifiable** : écriture seule, aucune modification, aucune suppression.
6. **Aucun secret dans le dépôt** : configuration fournie par Firebase Hosting.

## Identité visuelle

Fichiers sources (SVG et PNG) dans [`docs/identite/`](identite/).
