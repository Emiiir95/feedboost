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

## Écrans (routes)
| Route | Écran |
|-------|-------|
| `/produits` | Liste produits (datatable : onglets, sélection groupée, actions Supprimer/Publier/Générer) |
| `/produits/:id` | Fiche produit (titre, éditeur de description, galerie d'images, panneau Actions + Informations) |

Cliquer une ligne de la datatable ouvre la fiche produit ; les flèches `‹ ›` naviguent entre produits.

## Prototype fonctionnel (état partagé)

Le proto est **cliquable de bout en bout** via un store global ([src/store/store.tsx](src/store/store.tsx)) —
pensé pour tester le besoin métier :

- **Datatable** : onglets qui filtrent par statut, recherche (titre/SKU), tri cyclique, sélection
  multiple + « tout sélectionner », actions groupées **Supprimer / Publier / Générer**, **Ajouter Produit**.
- **Fiche produit** : édition du titre et de la description (toolbar markdown fonctionnelle, compteur de
  mots live), **Générer** (texte) et **Générer des images** qui **consomment des crédits**,
  **Enregistrer** / **Enregistrer et publier** / **Annuler** (snapshot), balises ajout/suppression,
  métachamps repliables.
- **Crédits** : le solde (haut droite) s'ouvre, propose des packs et l'**achat** incrémente le solde ;
  les générations le décrémentent (blocage si insuffisant).
- **Boutique** : le sélecteur change la boutique courante → la liste produits et le domaine suivent.
- **Thème** : bascule sombre/clair persistée.
- **Toasts** : chaque action donne un retour visuel.

> Les données sont en mémoire (seed) et repartent à zéro au rechargement — c'est voulu pour une maquette.

## Où toucher
| Besoin | Fichier |
|--------|---------|
| Marque, boutiques, navigation, compte | `src/data/config.ts` |
| Données produits (démo) | `src/data/products.ts` |
| Couleurs / thème | `src/styles/theme.css` |
| Boutons / badges partagés | `src/styles/ui.css` |
| Style datatable | `src/pages/products.css` |
| Style fiche produit | `src/pages/product-detail.css` |
| Barre du haut (breadcrumb, crédits, thème) | `src/components/layout/TopBar.tsx` |
| Icônes (mapping Polaris) | `src/icons/index.ts` |

Les icônes proviennent de [`@shopify/polaris-icons`](https://polaris-icons.shopify.com/) et sont
centralisées dans `src/icons/index.ts`.
