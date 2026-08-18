# Feedboost — Back‑office (prototype React)

Prototype du back‑office reproduisant la sidebar de référence : sélecteur de boutique,
navigation catalogue (Arborescence / Collections / Produits / Articles), section Opérations
(Générations + badge), carte d'affiliation et compte utilisateur. Thème sombre, accent doré,
icônes **Shopify (Polaris)**.

## Prérequis
- Node 18+

## Démarrer
```bash
npm install
npm run dev
```
Puis ouvrir l'URL affichée par Vite (par défaut http://localhost:5173).

## Build
```bash
npm run build
```

## Où toucher
| Besoin | Fichier |
|--------|---------|
| Marque, boutiques, navigation, compte | `src/data/config.ts` |
| Couleurs / thème | `src/styles/theme.css` |
| Style de la sidebar | `src/components/sidebar/sidebar.css` |
| Icônes (mapping Polaris) | `src/icons/index.ts` |

Les icônes proviennent de [`@shopify/polaris-icons`](https://polaris-icons.shopify.com/) et sont
centralisées dans `src/icons/index.ts`.
