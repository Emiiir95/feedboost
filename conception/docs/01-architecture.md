# 01 — Architecture

## 1. Vision

Feedboost est une plateforme **multi‑boutiques** : un compte utilisateur pilote N boutiques
connectées (ex. Shopify) et gère leur catalogue (arborescence, collections, produits, articles)
ainsi que des **générations** de contenu assistées par IA. Un programme d'**affiliation** est
intégré.

## 2. Périmètre applicatif

Trois surfaces :

| Surface        | Public              | Techno cible                     |
|----------------|---------------------|----------------------------------|
| **Back‑office (BO)** | Opérateurs / admins boutique | React + Vite + TypeScript |
| **Front (webapp)**   | Visiteurs / vitrine | Next.js (existant `webapp/`) |
| **Backend (API)**    | — | Hono + TypeORM (existant `backend/`) |

Ce dossier de conception se concentre sur le **BO** (prototype fourni) mais décrit l'ensemble.

## 3. Architecture technique

```
┌──────────────┐      ┌──────────────┐      ┌───────────────────────┐
│  BO (React)  │      │ Webapp (Next)│      │   Boutiques externes  │
│   Vite/TS    │      │   vitrine    │      │  (Shopify Admin API)  │
└──────┬───────┘      └──────┬───────┘      └───────────┬───────────┘
       │  REST/JSON          │  REST/JSON               │ OAuth + webhooks
       ▼                     ▼                          ▼
              ┌───────────────────────────────────────────┐
              │            Backend API (Hono)             │
              │  Auth · Boutiques · Catalogue · Générations│
              │            · Affiliation                   │
              └───────────────────┬───────────────────────┘
                                  │ TypeORM
                                  ▼
                       ┌────────────────────┐
                       │   PostgreSQL (BDD)  │
                       └────────────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    ▼                           ▼
         ┌────────────────────┐      ┌────────────────────┐
         │  File de jobs      │      │  Object storage    │
         │  (Générations IA)  │      │  (assets / exports)│
         └────────────────────┘      └────────────────────┘
```

## 4. Découpage back‑office (front BO)

Architecture par **feature** + couche UI partagée :

```
bo-react/src/
├── main.tsx / App.tsx        ← bootstrap + layout
├── data/config.ts            ← données de démo + config marque (à remplacer par l'API)
├── icons/                    ← ré-export des icônes Shopify (Polaris)
├── styles/                   ← thème (variables CSS) + reset
└── components/
    ├── layout/AppLayout      ← shell (sidebar + zone de contenu)
    └── sidebar/              ← sélecteur boutique, navigation, carte affiliation, compte
```

Principes : composants présentationnels, données injectées (props/config), thème par variables CSS,
icônes centralisées et réutilisables.

## 5. Flux clés

- **Sélection de boutique** : le sélecteur en haut de la sidebar change le contexte courant
  (`boutiqueId`) ; tous les modules sont scoping sur cette boutique.
- **Générations** : chaque module peut lancer un job → file d'attente → badge de compteur mis à jour
  (temps réel via polling/websocket).
- **Affiliation** : CTA « Devenir affilié » → onboarding du programme de parrainage.

Voir [`02-database.md`](02-database.md) pour le modèle de données et
[`03-back-office.md`](03-back-office.md) pour la spécification du BO.
