# 02 — Base de données

Modèle relationnel (PostgreSQL). Multi‑boutiques : tout le catalogue est rattaché à une `boutique`,
elle‑même rattachée à un `user` (propriétaire). Conventions : `snake_case`, clés `uuid`,
horodatage `created_at` / `updated_at`.

## 1. Entités

### user
Compte de la plateforme.
| Champ | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| name | text | ex. « Demo Feedboost » |
| email | text UNIQUE | ex. `demo@feedboost.io` |
| password_hash | text | |
| affiliate_id | uuid FK → affiliate.id NULL | si l'utilisateur est affilié |
| created_at / updated_at | timestamptz | |

### boutique
Une boutique connectée. Un user en possède plusieurs (« 2 boutiques »).
| Champ | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| user_id | uuid FK → user.id | propriétaire |
| name | text | ex. « Demo » |
| platform | enum(`shopify`,`woocommerce`,`manual`) | source |
| external_domain | text NULL | ex. `demo.myshopify.com` |
| access_token | text NULL | credential OAuth (chiffré) |
| status | enum(`connected`,`disconnected`,`error`) | |
| created_at / updated_at | timestamptz | |

### category (arborescence)
Arbre de catégories d'une boutique (auto‑référencée).
| Champ | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| boutique_id | uuid FK → boutique.id | |
| parent_id | uuid FK → category.id NULL | racine si NULL |
| name | text | |
| slug | text | |
| position | int | ordre |

### collection
| Champ | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| boutique_id | uuid FK → boutique.id | |
| title | text | |
| slug | text | |
| description | text NULL | |
| type | enum(`manual`,`smart`) | |

### product (produit)
| Champ | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| boutique_id | uuid FK → boutique.id | |
| title | text | |
| slug | text | |
| description | text NULL | |
| status | enum(`draft`,`active`,`archived`) | |
| price | numeric(10,2) NULL | |
| external_id | text NULL | id côté plateforme source |

### product_collection (N‑N)
`product_id` PK/FK, `collection_id` PK/FK.

### product_category (N‑N)
`product_id` PK/FK, `category_id` PK/FK.

### article
Contenu éditorial / blog.
| Champ | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| boutique_id | uuid FK → boutique.id | |
| title | text | |
| slug | text | |
| body | text NULL | |
| status | enum(`draft`,`published`) | |
| published_at | timestamptz NULL | |

### generation
Job de génération de contenu (IA). Alimente le compteur « Générations » de la sidebar.
| Champ | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| boutique_id | uuid FK → boutique.id | |
| target_type | enum(`product`,`collection`,`article`,`category`) | cible |
| target_id | uuid NULL | entité ciblée |
| status | enum(`queued`,`running`,`done`,`failed`) | le badge = COUNT(status IN queued,running) |
| prompt | text NULL | |
| result | jsonb NULL | |
| created_at / updated_at | timestamptz | |

### affiliate
Programme d'affiliation.
| Champ | Type | Notes |
|-------|------|-------|
| id | uuid PK | |
| user_id | uuid FK → user.id | |
| code | text UNIQUE | code de parrainage |
| clicks | int default 0 | |
| conversions | int default 0 | |
| balance | numeric(10,2) default 0 | gains cumulés |
| created_at | timestamptz | |

## 2. Relations (résumé)

```
user 1───N boutique 1───N category (self N-N via parent_id)
                  1───N collection ─┐
                  1───N product ────┼─N N─ product_collection
                  1───N category ───┼─N N─ product_category
                  1───N article
                  1───N generation
user 1───1 affiliate
```

## 3. Requête du badge « Générations »

```sql
SELECT COUNT(*) AS pending
FROM generation
WHERE boutique_id = $1
  AND status IN ('queued', 'running');
```

## 4. Schéma SQL (extrait)

```sql
CREATE TYPE boutique_platform AS ENUM ('shopify','woocommerce','manual');
CREATE TYPE boutique_status   AS ENUM ('connected','disconnected','error');
CREATE TYPE generation_status AS ENUM ('queued','running','done','failed');

CREATE TABLE "user" (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text NOT NULL,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  affiliate_id  uuid,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE boutique (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  name            text NOT NULL,
  platform        boutique_platform NOT NULL DEFAULT 'shopify',
  external_domain text,
  access_token    text,
  status          boutique_status NOT NULL DEFAULT 'connected',
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE generation (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  boutique_id uuid NOT NULL REFERENCES boutique(id) ON DELETE CASCADE,
  target_type text NOT NULL,
  target_id   uuid,
  status      generation_status NOT NULL DEFAULT 'queued',
  prompt      text,
  result      jsonb,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
-- (category, collection, product, article, affiliate : même style)
```
