# AI Creations Radar

Annuaire éditorial 100 % statique (React + TypeScript + Vite) hébergeable gratuitement sur **GitHub Pages** et actualisé automatiquement toutes les 12 heures par **GitHub Actions** (branche orpheline `data-store`, zéro backend, zéro clé API côté client).

## Points forts

- **50 créations vérifiées** (jeux jouables, mondes 3D/CAD, vidéo/audio, sciences, robotique, outils IA et business/SaaS rentables) classées sur les **9 grands modèles IA fin 2026** (Claude Opus 5.6, Claude Fable 5.2, GPT-6.3 Astra, Gemini 4 Neon / Carbon / Hydrogen, Kimi K3.2 / K3.1, DeepSeek-V4.1 et Multi-modèles).
- **Couvertures SVG déterministes uniques** par graine `id + title` avec échappement XML strict et vignettes GitHub OpenGraph fiables.
- **Badge `Nouveau 48h` 100 % dynamique** calculé à partir de `publishedAt` (priorité à `Revenu vérifié` sur les SaaS matures comme TrustMRR).
- **UX rapide & clavier** : palette `Cmd/Ctrl+K`, raccourcis `/`, `g`, `l`, `t`, liens filtrés partageables, export Markdown, export/import favoris JSON, export CSV sécurisé, comparateur 3 projets, mode sombre/clair et bascule `FR | EN`.
- **PWA installable & RSS 2.0** : `public/manifest.webmanifest`, `public/sw.js` (network-first sur `./data/*.json`), `public/feed.xml`, `public/llms.txt` et `public/sitemap.xml`.
- **Pipeline CI/CD durci** : permissions minimales par job, validation Zod anti-régression, alertes optionnelles Discord/Telegram Tier S (`scripts/notify.mjs`), et formulaires d'Issues communautaires.

## Démarrage rapide

```bash
npm ci
npm run dev       # Aperçu local
npm test          # Tests unitaires (node:test)
npm run lint      # Vérification TypeScript
npm run build     # Build statique dans dist/
```

## Guide de déploiement complet (GitHub Pages + Actions)

Consultez **[GUIDE_DEPLOIEMENT.md](./GUIDE_DEPLOIEMENT.md)** pour le tutoriel pas à pas en 7 étapes (activation GitHub Pages, permissions `data-store`, secrets optionnels `GEMINI_API_KEY` / Discord / Telegram, vérification RSS/`llms.txt`, cadence 6h et dépannage).
