# THE WOLF — Neon, administration et médias

## Base de données
- Le schéma PostgreSQL est dans `database/schema.sql`.
- La variable `DATABASE_URL` est configurée dans Vercel pour Production, Preview et Development.
- Le pilote PostgreSQL et le client serveur se trouvent dans `lib/db.ts`.
- Le diagnostic de connexion est disponible sur `/api/health/database`.

## Sécurité et Super Admin
Les variables serveur suivantes sont configurées dans Vercel :
- `AUTH_SECRET` : secret de signature des sessions.
- `ADMIN_SETUP_TOKEN` : jeton de première installation.
- `ADMIN_EMAIL` : `drivelinkxv76@gmail.com`.
- `NEXT_PUBLIC_SITE_URL` : URL canonique utilisée dans les invitations.

Pour initialiser le Super Admin :
1. Ouvrir la page `/admin` du déploiement de prévisualisation.
2. Dans Vercel → Settings → Environment Variables, copier la valeur de `ADMIN_SETUP_TOKEN` et la saisir dans le champ du jeton d'installation.
3. Créer un mot de passe personnel d'au moins 12 caractères.
4. Une fois le compte créé, le jeton ne permet plus de créer un autre Super Admin car l'API refuse toute seconde initialisation. Il peut ensuite être supprimé des variables Vercel.

Les mots de passe sont hachés avec scrypt. Les sessions sont signées, HTTP-only, SameSite=Strict et expirent après 8 heures. Les invitations utilisent des jetons hachés, à usage unique, valables 72 heures. Les autorisations sont contrôlées côté serveur. Le Super Admin ne peut pas être désactivé ni rétrogradé.

## Fonctions d'administration déjà intégrées
- Connexion, déconnexion et initialisation du Super Admin.
- Invitations d'administrateurs avec choix de leur propre mot de passe.
- Gestion des rôles, autorisations et désactivation/réactivation des comptes.
- Gestion des produits, collections et looks de la section The Story.
- Bibliothèque de photos et vidéos, remplacement, publication, archivage et suppression.
- Journal d'audit.
- Catalogue public alimenté par les éléments publiés en base.

Les liens d'invitation sont actuellement générés dans le dashboard pour transmission manuelle. L'envoi automatique par e-mail nécessite une clé d'un fournisseur d'e-mail (par exemple Resend).

## Stockage des médias
L'API d'upload est intégrée à Vercel Blob. Pour l'activer :
1. Créer un Blob Store dans Vercel Storage.
2. Ajouter `BLOB_READ_WRITE_TOKEN` comme variable serveur dans Vercel (ne jamais utiliser le préfixe `NEXT_PUBLIC_`).
3. Redéployer le projet.

Les photos acceptées sont JPEG, PNG, WebP et AVIF (15 Mo maximum). Les vidéos acceptées sont MP4, WebM et QuickTime (100 Mo maximum).

## Déploiement
Le travail est isolé sur la branche `feature/neon-database-connection`. La prévisualisation doit être testée avant de fusionner vers `main` et de mettre à jour le site public.
