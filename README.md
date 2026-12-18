<p align="center"><img src="docs/identite/logo_RHConnect_1024.png" alt="Logo RHConnect Gabon" width="140"></p>

# RHConnect Gabon

Plateforme RH numérique pour l'administration gabonaise, réalisée pour le **Hackathon SIGRH**. Elle suit le parcours d'un agent de l'État, du recrutement à la retraite, avec des démarches numériques, traçables et vérifiables.

- Application en ligne : https://rhconnect-gabon.web.app
- Dépôt : https://github.com/rhconnect-gabon/sigrh-hackathon

> Prototype de concours. Toutes les données de démonstration sont fictives. Les documents générés n'ont aucune valeur officielle.

## Les trois procédures

| Procédure | Ce que fait l'application |
| --- | --- |
| **Recrutement** | Candidature publique et inscription d'un fonctionnaire (ministère puis secteur en listes liées). L'espace RH examine, valide ou rejette avec motif, et attribue un matricule. |
| **Carrière** | Dossier agent avec historique. L'agent dépose une demande d'avancement ou de mutation, traitée par la RH (validée ou rejetée). |
| **Retraite** | Date de départ prévue calculée depuis la date de naissance (âge par défaut : 60 ans, à vérifier dans la réglementation), demande de départ, situation « retraité », attestation. |

## Transparence

- **Suivi public** par numéro de dossier (`/suivi.html`) : seul le statut est visible, aucune donnée personnelle.
- **Vérification par QR** (`/verif.html?c=<code>`) : toute attestation délivrée est enregistrée et vérifiable publiquement.
- **Journal d'audit en ajout seulement** : les actions sensibles sont écrites dans la collection `journal`, que les règles interdisent de modifier ou de supprimer. Export CSV depuis l'administration.

## Rôles

| Rôle | Droits |
| --- | --- |
| Agent | Lit son propre dossier et ses demandes, dépose une demande, lit les messages et documents qui lui sont destinés. |
| RH | Lit tous les dossiers, traite candidatures, inscriptions et demandes, délivre les attestations, écrit au journal. |
| Administrateur | Tout ce que fait la RH, plus la gestion des rôles, les suppressions et les paramètres. |

Le rôle d'un nouveau compte est forcé à `agent` par les règles ; seul un administrateur peut le changer.

## Choix techniques

- **Stockage des pièces dans Firestore** : les pièces sont enregistrées en base64 dans la collection `fichiers` (limite de 950 Ko par fichier) plutôt que sur Cloudinary. Cela évite un service de plus pour la démo ; un stockage externe serait nécessaire au passage à l’échelle.
- **Attestation PDF** : le document est généré par la page de vérification, avec QR code, puis enregistré en PDF par la fonction d’impression du navigateur (aucune bibliothèque à charger).

- **Frontend** : HTML, CSS et JavaScript sans étape de compilation, pensé mobile d'abord.
- **PWA** : manifest, service worker (réseau d'abord, cache en secours) et page hors ligne. Installable sur téléphone.
- **Firebase** : Authentication (email et mot de passe), Firestore (données et règles de sécurité par rôle), Hosting (HTTPS).
- **Bibliothèques** : `qrcode.js` pour les QR de vérification.
- **Aucun secret dans le dépôt** : la configuration Firebase est fournie par Hosting (`/__/firebase/init.js`).

## Structure du dépôt

```
public/            application web
  *.html           pages (accueil, connexion, inscription, candidature, suivi, vérification, agent, administration…)
  js/              logique par page (adm-*.js pour l'administration)
  css/style.css    styles
  img/             logo et icônes
  sw.js            service worker
  manifest.webmanifest
firestore.rules    règles de sécurité par rôle
firebase.json      configuration Hosting et Firestore
docs/              architecture, schéma de données, identité visuelle
```

## Installation et déploiement

```bash
git clone https://github.com/rhconnect-gabon/sigrh-hackathon.git
cd sigrh-hackathon
npm install -g firebase-tools
firebase login
firebase use <votre-projet>
firebase deploy
```

Il n'y a pas d'étape de build. Il faut activer Authentication (email et mot de passe) et Firestore dans la console Firebase.

## Sécurité

Les règles (`firestore.rules`) appliquent, par collection : accès par rôle, champs autorisés (`hasOnly`), types et tailles validés, dates imposées côté serveur, suivi et vérification en lecture unitaire (pas de listing public) et journal en ajout seulement. Détails dans [`docs/architecture.md`](docs/architecture.md).

## Limites connues

- Pièces limitées à 950 Ko par fichier (stockage Firestore) ; l’attestation PDF passe par l’impression du navigateur.

- Les pièces jointes sont stockées en base64 dans Firestore (950 Ko maximum par fichier), sans stockage externe : suffisant pour la démonstration, à remplacer en production.
- Trois rôles (agent, RH, administrateur). La validation par un directeur de direction n'est pas implémentée.
- L'attestation est imprimée ou enregistrée en PDF depuis la page de vérification, sans génération PDF dédiée.
- Pas de limitation anti-spam sur les formulaires publics.
- Les photos de profil sont réduites (256 px) et stockées en base64 dans Firestore, sans stockage externe.
- Les listes de spécialités et de fonctions des tuiles d’inscription sont générales, pas la nomenclature officielle des corps et emplois.
- Les photos de profil sont chargées avec la liste des comptes dans le Tableau de bord : adapté à quelques centaines de comptes, à paginer au-delà.
- Les notifications et alertes de retraite sont calculées à l'ouverture de la page (pas de serveur) : aucun envoi automatique.
- La liste des ministères et secteurs est une liste générale, à remplacer par la source officielle.
- Quotas gratuits Firebase : suffisants pour un concours, hors périmètre pour un passage à l'échelle.

## Démonstration

**À COMPLÉTER** : comptes de démonstration (un par rôle), parcours conseillé, captures d'écran.

## Auteur

Projet réalisé pour le Hackathon SIGRH, Gabon.

## Documentation

- [Architecture et modèle de données](docs/architecture.md)
- [Histoire de démonstration](docs/histoire-de-demo.md)
- [Plan de tests par rôle](docs/tests-roles.md)
