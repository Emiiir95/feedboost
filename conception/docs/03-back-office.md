# 03 — Back‑office (spécification)

## 1. Layout général

Application « shell » à 2 zones :

```
┌──────────────┬───────────────────────────────────────┐
│   Sidebar    │              Zone de contenu          │
│  (fixe, ~280)│         (module courant scoping        │
│              │           sur la boutique active)      │
└──────────────┴───────────────────────────────────────┘
```

Thème **sombre** (near‑black) avec un accent **doré/ambre** (CTA affiliation, badges).

## 2. Sidebar (de haut en bas)

Reproduit fidèlement la maquette de référence.

1. **Label de section** : « Boutiques ».
2. **Sélecteur de boutique** (carte encadrée) :
   - icône boutique (Shopify `StoreIcon`) ;
   - **nom de la boutique** en gras (« Demo ») ;
   - **nombre de boutiques connectées** en dessous (« 2 boutiques ») ;
   - à droite : chevron haut/bas (`SelectIcon`) pour **changer de boutique** + roue crantée
     (`SettingsIcon`) pour les réglages de la boutique.
   > Remplace l'ancien « sélecteur de module » : c'est désormais un **sélecteur de boutiques**.
3. **Navigation principale** (module de la boutique) :
   - Arborescence · Collections · **Produits** (état actif) · Articles.
4. **Label de section** : « Opérations ».
5. **Générations** avec **badge compteur** (jobs en attente/en cours).
6. *Spacer* (pousse le bas de la sidebar).
7. **Carte Affiliation** : « Gagnez de l'argent en recommandant Feedboost. » + bouton
   **« Devenir affilié »** (accent doré, flèche ↗).
8. **Compte utilisateur** : avatar (initiales), nom (« Demo Feedboost »),
   email (« demo@feedboost.io ») + action **déconnexion**.

## 3. États & interactions

| Élément | Interaction |
|--------|-------------|
| Item de nav | hover (surface), actif (pilule claire), clic → route module |
| Sélecteur boutique (chevron) | ouvre la liste des boutiques connectées |
| Roue crantée | réglages de la boutique courante |
| Badge Générations | reflète `COUNT` des jobs `queued`+`running` |
| Devenir affilié | ouvre l'onboarding d'affiliation |
| Déconnexion | termine la session |

## 4. Correspondance icônes (Shopify / Polaris)

| Rôle sidebar | Icône Polaris |
|--------------|---------------|
| Boutique (sélecteur) | `StoreIcon` |
| Changer de boutique | `SelectIcon` |
| Réglages boutique | `SettingsIcon` |
| Arborescence | `MenuHorizontalIcon` / hiérarchie |
| Collections | `CollectionIcon` |
| Produits | `ProductIcon` |
| Articles | `BlogIcon` |
| Générations | `MagicIcon` |
| Affiliation | `MegaphoneIcon` + `ArrowDiagonalIcon` |
| Déconnexion | `ExitIcon` |

Les icônes sont importées depuis `@shopify/polaris-icons` et centralisées dans
`src/icons/index.ts` (mapping robuste). Les noms exacts sont figés côté prototype.

## 5. Données (démo → API)

Le prototype lit `src/data/config.ts` (marque, boutiques, navigation, compte). En production,
ces données proviennent de l'API backend (`GET /me`, `GET /boutiques`, `GET /boutiques/:id/nav`,
`GET /boutiques/:id/generations/pending`).
