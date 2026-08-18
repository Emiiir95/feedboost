# Conception — Feedboost

Conception poussée du produit **Feedboost** : une plateforme SaaS de gestion multi‑boutiques
(type Shopify) avec génération de contenu assistée. Ce dossier contient la conception fonctionnelle
et technique (architecture, base de données, back‑office) ainsi qu'un **prototype React** du
back‑office reproduisant la sidebar de référence.

## Structure

```
conception/
├── README.md                  ← ce fichier
├── docs/
│   ├── 01-architecture.md      ← vision, périmètre, architecture technique (front / BO / backend / BDD)
│   ├── 02-database.md          ← modèle de données (entités, relations, schéma SQL)
│   ├── 03-back-office.md       ← spécification du back‑office (navigation, écrans, sidebar)
│   └── 04-roadmap.md           ← découpage en lots / roadmap
└── bo-react/                   ← prototype React (Vite + TypeScript) du back‑office
    └── src/…                   ← sidebar fidèle à la maquette (icônes Shopify / Polaris)
```

## Lancer le prototype BO

```bash
cd conception/bo-react
npm install
npm run dev
```

## Périmètre produit (résumé)

Feedboost permet à un utilisateur de connecter **plusieurs boutiques**, puis de gérer pour chacune :

| Module          | Rôle |
|-----------------|------|
| **Arborescence**| Structure de catégories / navigation de la boutique |
| **Collections** | Regroupements de produits |
| **Produits**    | Catalogue produit |
| **Articles**    | Contenu éditorial / blog |
| **Générations** | Jobs de génération de contenu (IA) — file d'attente avec compteur |

Transverses : sélecteur de boutique, compte utilisateur (déconnexion), programme d'**affiliation**.
