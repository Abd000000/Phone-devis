# Gestion de devis — réparation de téléphones

Application mono-utilisateur pour gérer des clients et des devis de réparation de téléphones : fiches clients, devis avec lignes d'articles/prestations, suivi de statut, export PDF.

## Stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript
- Tailwind CSS v4
- PostgreSQL via [Neon](https://neon.tech) + [Prisma](https://www.prisma.io)
- Auth mono-utilisateur : cookie de session signé (JWT), identifiants dans les variables d'environnement
- [`@react-pdf/renderer`](https://react-pdf.org) pour la génération des devis en PDF
- Déploiement cible : [Vercel](https://vercel.com)

## 1. Installation locale

```bash
npm install
```

## 2. Base de données (Neon)

1. Crée un compte gratuit sur [neon.tech](https://neon.tech) et un nouveau projet.
2. Dans l'onglet **Connection details** du dashboard Neon, récupère :
   - l'URL de connexion **pooled** (via PgBouncer) → `DATABASE_URL`
   - l'URL de connexion **directe** → `DIRECT_URL` (nécessaire pour les migrations Prisma)
3. Copie `.env.example` vers `.env` et renseigne ces deux URLs.

```bash
cp .env.example .env
```

4. Applique le schéma à la base :

```bash
npx prisma migrate dev --name init
```

## 3. Identifiants de connexion

L'application n'a qu'un seul utilisateur, défini par variables d'environnement.

1. Choisis un identifiant et complète `APP_USERNAME` dans `.env`.
2. Génère le hash bcrypt de ton mot de passe :

```bash
npm run hash-password -- "ton-mot-de-passe"
```

3. Colle le résultat dans `APP_PASSWORD_HASH` (garde les guillemets), **en échappant chaque `$` par `\$`** (ex: `\$2a\$10\$abc...`). C'est indispensable : le hash bcrypt contient plusieurs `$`, et Next.js interprète `$xxx` dans les fichiers `.env` comme une référence à une autre variable d'environnement — sans l'échappement, le hash est silencieusement corrompu et la connexion échoue avec "Identifiants incorrects".
4. Renseigne `SESSION_SECRET` avec une chaîne aléatoire longue (ex: `openssl rand -base64 32`).

## 4. En-tête des devis PDF

Renseigne dans `.env` les informations qui apparaîtront sur chaque devis PDF : `COMPANY_NAME`, `COMPANY_ADDRESS`, `COMPANY_PHONE`, `COMPANY_EMAIL`, `COMPANY_SIRET`, `DEVIS_CONDITIONS` (texte de garantie/conditions), et optionnellement `COMPANY_LOGO_URL` (URL publique d'une image de logo).

## 5. Lancer en local

```bash
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000) et connecte-toi avec les identifiants configurés à l'étape 3.

## 6. Déploiement sur Vercel

1. Pousse le projet sur un repo Git (GitHub/GitLab/Bitbucket).
2. Sur [vercel.com](https://vercel.com), importe le repo.
3. Renseigne toutes les variables d'environnement de `.env` dans les **Project Settings → Environment Variables** de Vercel.
4. Déploie. Le script `build` (`prisma generate && next build`) s'occupe de générer le client Prisma automatiquement.
5. Si c'est le premier déploiement, exécute la migration Prisma contre la base Neon de prod depuis ta machine (avec le `.env` pointant vers la base de prod) :

```bash
npx prisma migrate deploy
```

## Structure du projet

```
prisma/schema.prisma        # Modèle de données (Client, Devis, LigneDevis, StatusHistory...)
src/
  middleware.ts              # Protège toutes les pages sauf /login
  lib/                       # Prisma client, auth (JWT), numérotation des devis, calculs, validation (zod)
  app/
    login/                   # Page de connexion
    (app)/                   # Pages authentifiées (tableau de bord, clients, devis)
    actions/                 # Server actions (mutations : créer/modifier/supprimer/dupliquer)
  components/                # Composants réutilisables (formulaires, nav, badges de statut...)
  pdf/DevisDocument.tsx       # Template PDF du devis
scripts/hash-password.mjs    # Utilitaire pour générer le hash bcrypt du mot de passe
```

## Notes

- La TVA est désactivée par défaut sur chaque devis, mais peut être activée et son taux ajusté au cas par cas.
- Les devis sont numérotés automatiquement par année (`DEVIS-2026-001`, `DEVIS-2026-002`...).
- Il n'y a pas de lien public de consultation des devis : toutes les pages nécessitent d'être connecté.
- Pour faire évoluer le modèle de données, modifie `prisma/schema.prisma` puis lance `npx prisma migrate dev --name <description>`.
