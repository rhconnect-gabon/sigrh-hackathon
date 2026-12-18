# Histoire de démonstration (fil rouge, 3 minutes)

Une seule histoire, du recrutement à la retraite. Données fictives uniquement.

## Préparation (une fois)

1. Se connecter avec le compte administrateur, ouvrir le Tableau de bord, onglet **Agents**, puis **Activer 10 agents démo** (matricules `DEMO-01` à `DEMO-10`).
2. Onglet **Comptes** : lier le compte agent de démonstration au matricule `DEMO-07` (Rodrigue Mintsa, retraite prévue le 14/03/2027). Le même compte sert aux étapes 4 à 6.
3. Vérifier que le compte RH a le rôle `rh`.

## Parcours

| # | Qui | Action | Ce que l'on montre |
| --- | --- | --- | --- |
| 1 | Candidat (public) | Remplir `/inscription.html` : ministère, secteur, tuile de famille de métier, spécialité, fonction | Listes qui s'adaptent ; un numéro de dossier est remis |
| 2 | Public | Saisir ce numéro dans `/suivi.html` | Statut seul, aucune donnée personnelle |
| 3 | RH | Tableau de bord, **Dossiers**, ouvrir l'inscription, **Valider** | Un dossier agent est créé avec un matricule généré ; l'action entre au journal |
| 4 | Agent | Ouvrir **Mon profil** (photo, identité, poste, métier, retraite), puis déposer une demande d'avancement | Profil structuré ; demande enregistrée |
| 5 | RH | Onglet **Demandes**, valider la demande | L'historique de la fiche est mis à jour ; l'agent voit la décision dans **Notifications** |
| 6 | RH puis agent | Onglet **Synthèse**, liste « Départs prévus sous 12 mois » ; l'agent ouvre **Notifications** | Rodrigue Mintsa apparaît ; l'alerte de départ à venir s'affiche pour l'agent |
| 7 | RH | Onglet **Agents**, bouton **Attestation** | Page de vérification avec QR code, « Imprimer ou enregistrer en PDF » |
| 8 | N'importe qui | Scanner le QR code (`/verif.html?c=…`) | « Document authentique » avec les informations enregistrées |
| 9 | Administrateur | Onglet **Journal** | Qui, quoi, quand ; export CSV |

## Trois points à dire au jury

1. **Traçabilité** : chaque action sensible est écrite dans un journal en ajout seulement.
2. **Sécurité par rôle** : un agent ne voit que son dossier ; les règles Firestore sont testées avec chaque rôle ([plan de tests](tests-roles.md)).
3. **Utilisable partout** : application installable sur téléphone, avec page hors ligne.

## Limites assumées

Voir la section « Limites connues » du [README](../README.md) : pas de rôle directeur, pièces jointes en base64, attestation imprimée depuis le navigateur, listes de ministères et de métiers générales.
