# Plan de tests par rôle

Objectif : vérifier que chaque rôle ne peut faire que ce qui lui est permis. Les règles de sécurité sont dans [`firestore.rules`](../firestore.rules).

**Comptes à utiliser :** un visiteur non connecté, le compte agent de démonstration (lié à `DEMO-07`), le compte RH et le compte administrateur.

**Légende :** `OK` = l'action doit réussir · `Refusé` = elle doit être bloquée (message d'accès refusé, bouton absent ou erreur) · `—` = sans objet. La dernière colonne se coche pendant les tests : ☐ à faire, ☑ conforme, ☒ anomalie.

| Action | Public | Agent | RH | Admin | Testé |
| --- | --- | --- | --- | --- | --- |
| Déposer une candidature ou une inscription | OK | OK | OK | OK | ☐ |
| Suivre un dossier par son numéro | OK | OK | OK | OK | ☐ |
| Vérifier un document par QR code | OK | OK | OK | OK | ☐ |
| Ouvrir le Tableau de bord (`/admin.html`) | Refusé | Refusé | OK | OK | ☐ |
| Lire son propre dossier (`/profil.html`, `/agent.html`) | Refusé | OK | — | — | ☐ |
| Lire le dossier d'un autre agent | Refusé | Refusé | OK | OK | ☐ |
| Déposer une demande (avancement, mutation, retraite) | Refusé | OK | — | — | ☐ |
| Valider ou rejeter une demande | Refusé | Refusé | OK | OK | ☐ |
| Changer le rôle d'un compte | Refusé | Refusé | Refusé | OK | ☐ |
| Se retirer son propre rôle administrateur | — | — | — | Refusé | ☐ |
| Lire le journal d'audit | Refusé | Refusé | OK | OK | ☐ |
| Modifier ou supprimer une ligne du journal | Refusé | Refusé | Refusé | Refusé | ☐ |
| Supprimer un agent | Refusé | Refusé | Refusé | OK | ☐ |
| Modifier la photo d'un autre compte | Refusé | Refusé | Refusé | Refusé | ☐ |
| Lire un message destiné à une autre catégorie | — | Refusé | OK | OK | ☐ |
| Créer un compte avec un rôle autre que `agent` | Refusé | Refusé | Refusé | Refusé | ☐ |

## Test direct des règles (sans passer par l'application)

Dans la console Firebase, Firestore, onglet **Règles**, ouvrir le **simulateur de règles** : choisir l'opération (lecture ou écriture), saisir le chemin (par exemple `/agents/DEMO-01`), l'identifiant d'un compte connecté, puis lancer. Le résultat doit correspondre au tableau ci-dessus.

## Autres vérifications

- Petit téléphone et connexion lente : les pages principales restent utilisables.
- Mode avion : une page déjà consultée s'affiche, une page jamais ouverte montre « Vous êtes hors ligne ».
- Aucune clé secrète dans le dépôt (la configuration Firebase publique est fournie par Hosting).

## Résultats

| Date | Testeur | Anomalies constatées | Corrigées |
| --- | --- | --- | --- |
|  |  |  |  |
