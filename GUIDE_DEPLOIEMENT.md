# Guide de déploiement complet — AI Creations Radar

Ce guide explique pas à pas comment déployer gratuitement **AI Creations Radar** sur **GitHub Pages** avec collecte automatique toutes les 12 heures via **GitHub Actions**, sans aucun serveur backend et sans aucune clé API exposée côté client.

---

## 0. Prérequis & architecture

- Un compte **GitHub** (dépôt **public** recommandé pour profiter gratuitement de GitHub Pages et des minutes GitHub Actions illimitées).
- **Node.js 22+** et **Git** installés sur votre poste pour la vérification locale initiale.
- *(Optionnel)* Une clé gratuite **Gemini API** (Google AI Studio) pour l'enrichissement éditorial en CI uniquement.
- *(Optionnel)* Un webhook **Discord** ou un bot **Telegram** pour recevoir les alertes des nouveaux projets **Tier S**.

```text
  9 sources publiques (toutes les 12h : 05h17 & 17h17 Europe/Paris)
        │
        ▼
  GitHub Actions (.github/workflows/sync-and-deploy.yml)
    ├─ Restaure la branche orpheline `data-store`
    ├─ Execute `npm run data:build` (dedupe + Zod anti-régression + enrich.mjs optionnel)
    ├─ Génère `public/data/*.json`, `public/feed.xml`, `public/llms.txt`, `public/sitemap.xml`
    ├─ Envoie les alertes Discord/Telegram Tier S (`scripts/notify.mjs`, silencieux sans secret)
    ├─ Exécute `npm test && npm run lint && npm run build` -> `dist/`
    ├─ Force-push 1 seul commit propre sur la branche orpheline `data-store` (zéro spam sur `main`)
    └─ Déploie `dist/` sur GitHub Pages (`actions/deploy-pages@v4`)
```

---

## Étape 1 — Créer le dépôt GitHub public & vérifier en local

1. Créez un nouveau dépôt **public** sur GitHub, par exemple `ai-creations-radar` (sans README initial pour éviter les conflits).
2. À la racine du projet, remplacez `OWNER/REPO` dans `src/components/PipelineView.tsx` et `src/components/ProjectDetailView.tsx` par votre identifiant GitHub et le nom du dépôt (pour que les formulaires d'Issues pointent vers votre fork).
3. Vérifiez localement que tout compile et passe :

```bash
npm ci
npm test
npm run lint
npm run build
```

4. Initialisez Git et poussez vers `main` :

```bash
git init -b main
git add .
git commit -m "feat: initial release AI Creations Radar v3.0"
git remote add origin https://github.com/<OWNER>/<REPO>.git
git push -u origin main
```

---

## Étape 2 — Activer GitHub Pages

1. Ouvrez votre dépôt sur GitHub → **Settings** → **Pages**.
2. Dans **Build and deployment** → **Source**, sélectionnez **GitHub Actions** (et **non** « Deploy from a branch »).
3. L'application utilise `base: './'` dans `vite.config.ts` et le routage hash (`#/explore`, `#/collections`, `#/favorites`, `#/pipeline`) : aucun `CNAME` ni configuration SPA n'est nécessaire pour `https://<OWNER>.github.io/<REPO>/`.

---

## Étape 3 — Configurer les permissions du Workflow & la branche orpheline `data-store`

1. Allez dans **Settings** → **Actions** → **General** → **Workflow permissions**.
2. Activez **Read and write permissions** (nécessaire pour que le job `sync-and-build` puisse pousser l'instantané unique sur la branche orpheline `data-store`).
3. Dans `.github/workflows/sync-and-deploy.yml`, les permissions sont volontairement minimales et cloisonnées par job :
   - `sync-and-build` : `contents: write` uniquement.
   - `deploy` : `pages: write` et `id-token: write` uniquement.
4. La branche `data-store` est créée automatiquement lors du premier run réussi : elle est **orpheline et écrasée à chaque passage** (1 seul commit), ce qui garde l'historique de `main` parfaitement propre.

---

## Étape 4 — Ajouter les secrets gratuits optionnels

Aucun secret n'est obligatoire : sans secret, le pipeline tourne intégralement avec le repli déterministe et `scripts/notify.mjs` s'arrête proprement avec le code `0`.

Pour activer les options, allez dans **Settings** → **Secrets and variables** → **Actions** → **New repository secret** :

| Secret | Rôle | Gratuit ? |
| --- | --- | --- |
| `GEMINI_API_KEY` | Enrichissement batché en CI uniquement (`gemini-4-hydrogen` → `gemini-3.8-flash` → `gemini-3.5-flash-lite`). **Jamais** exposée dans `src/` ni `dist/`. | Oui (Free Tier) |
| `DISCORD_WEBHOOK_URL` | Webhook d'un salon Discord pour recevoir jusqu'à 5 nouveaux projets **Tier S** par run. | Oui |
| `TELEGRAM_BOT_TOKEN` | Token créé via `@BotFather` pour les alertes Telegram. | Oui |
| `TELEGRAM_CHAT_ID` | Identifiant numérique du canal ou chat Telegram destinataire. | Oui |

*(Note : `GITHUB_TOKEN` est fourni automatiquement par GitHub Actions, ne le créez pas.)*

---

## Étape 5 — Lancer le premier run & vérifier les artefacts

1. Ouvrez l'onglet **Actions** → sélectionnez **Sync Data & Deploy GitHub Pages** → **Run workflow** → branche `main`.
2. Attendez la fin des deux jobs (`sync-and-build` puis `deploy`, environ 1 à 2 minutes).
3. Vérifiez les URLs publiques déployées :
   - Site principal : `https://<OWNER>.github.io/<REPO>/`
   - Santé des 9 collecteurs : `https://<OWNER>.github.io/<REPO>/data/sources-health.json`
   - Catalogue JSON (50+ projets) : `https://<OWNER>.github.io/<REPO>/data/projects.json`
   - Flux RSS 2.0 : `https://<OWNER>.github.io/<REPO>/feed.xml`
   - Index GEO pour moteurs IA : `https://<OWNER>.github.io/<REPO>/llms.txt`
   - Sitemap XML : `https://<OWNER>.github.io/<REPO>/sitemap.xml`
   - Manifeste PWA : `https://<OWNER>.github.io/<REPO>/manifest.webmanifest`
4. Dans la console navigateur (DevTools), vérifiez `0` erreur et `0` avertissement.

---

## Étape 6 — Personnaliser la cadence & ajouter vos propres sources

### Passer de 12h à 6h
Dans `.github/workflows/sync-and-deploy.yml`, commentez la ligne `17 4,16 * * *` et décommentez :
```yaml
- cron: '17 1,7,13,19 * * *'
  timezone: 'Europe/Paris'
```

### Ajouter un projet manuellement
Éditez `scripts/config/manual-seeds.json` (respectez le schéma Zod : `id`, `slug`, `title`, `creator`, `category`, `primaryModel`, `stack`, `url`, `urlType`, `sourcePlatform`, `tags`, `metric`, `score`, `tier`, `publishedAt`, `shortDescription`, `shortDescriptionEn`). Les entrées manuelles sont fusionnées avant déduplication à chaque build et survivent aux mises à jour.

### Personnaliser les sources externes
Consultez `scripts/collectors/` pour ajouter une chaîne YouTube (flux Atom public), un dépôt `awesome-*` GitHub ou un compte Bluesky public (en évitant toujours les endpoints morts/bloqués : `reddit.com/.json`, `reddit.com/.rss`, `nitter.*`, `searchPosts` Bluesky non authentifié, API X payante).

---

## Étape 7 — Dépannage rapide

- **Erreur 404 sur les assets ou `./data/projects.json`** : vérifiez que `vite.config.ts` contient bien `base: './'` et que la source GitHub Pages est **GitHub Actions**.
- **Erreur 403 lors du push sur `data-store`** : vérifiez **Settings → Actions → General → Workflow permissions → Read and write permissions**.
- **Erreur 429 (rate-limit GitHub/Gemini)** : le pipeline applique déjà un backoff jittered et une cascade de modèles Gemini Free Tier (`gemini-4-hydrogen` → `gemini-3.8-flash` → `gemini-3.5-flash-lite`) avec repli vers le snapshot valide précédent.
- **Désactivation automatique du cron après 60 jours d'inactivité** : GitHub suspend les workflows planifiés si aucun commit n'est poussé sur le dépôt pendant 60 jours. Un clic sur **Actions → Enable workflow** ou un petit commit relance immédiatement la cadence 12h.
- **Réinitialiser proprement la branche `data-store`** :
  ```bash
  git push origin --delete data-store
  ```
  Puis relancez **Run workflow** dans GitHub Actions : une nouvelle branche orpheline propre sera recréée automatiquement.
- **Durcissement sécurité (SHA pinning)** : pour les forks critiques, remplacez les tags `@v4` / `@v3` dans `.github/workflows/sync-and-deploy.yml` par les SHA complets de 40 caractères correspondants et activez **Dependabot** pour l'écosystème `github-actions`.
