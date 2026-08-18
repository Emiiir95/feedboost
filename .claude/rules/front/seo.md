# SEO — webapp (Next.js Pages Router)

Couche SEO maison de la **webapp** publique : canonical/hreflang locale-safe, Open Graph/Twitter, JSON-LD
structuré, sitemap dynamique + robots statique, pagination blog crawlable. Zéro dépendance runtime (types `schema-dts`
en devDependency).

> Portée : `webapp/` uniquement (SSR/SSG public). Le back-office et l'expo-app n'ont pas de couche SEO.

---

## 0. Principes (TL;DR)

1. **Pages Router + `next/head`.** Pas d'App Router / Metadata API. React 19 hisse `<title>/<meta>/<link>` dans le `<head>`.
2. **Composant maison, pas `next-seo`.** Couche 0-dépendance runtime, testée, correcte.
3. **`getCanonicalUrl` = source unique.** canonical = `og:url` = hreflang-self, tous construits par la même fonction → ils ne peuvent pas diverger.
4. **`PageSeo` est le SEUL émetteur de hreflang.** (Aucun composant `MetaI18N`/legacy.)
5. **`DefaultSeo` n'émet jamais de canonical / `og:url` racine.** Un canonical racine site-wide dé-indexe toutes les pages vers la home.
6. **JSON-LD = un composant testé par type.** `build*JsonLd` pur co-localisé + composant fin + `.test.ts`, exposés via le barrel `SEO.*`. Types via `schema-dts` (0 runtime).
7. **Jamais de donnée fabriquée.** On *gate* sur les champs requis (`return null`).
8. **Le sitemap ne liste que des URLs indexables.** Slug inexistant → **vrai 404** (`notFound`), pas de soft-404 à 200.

---

## 1. Carte des fichiers (`webapp/src/components/atoms/SEO/`)

```
SEO/
├── index.ts                 # barrel: SEO.Default / SEO.Page / SEO.*JsonLd
├── DefaultSeo.tsx (+ .test) # invariants site-wide (rendu 1× dans _app)
├── PageSeo.tsx    (+ .test) # SEO par page: canonical, og/twitter, robots, hreflang (SEUL émetteur)
├── utils.ts       (+ .test) # getCanonicalUrl (canonical/og:url/hreflang)
├── type.ts                  # enum MetaKeys (clés de dédup next/head)
├── JsonLd.tsx     (+ .test) # atome bas-niveau: serializeJsonLd (échappe '<') + <script ld+json>
├── OrganizationJsonLd.tsx (+ .test)  # site-wide (dans _app)
├── ArticleJsonLd.tsx      (+ .test)  # blog/[slug]
└── BreadcrumbJsonLd.tsx   (+ .test)  # pages profondes (blog détail, contact)
```

Locales : `fr` (défaut, pas de préfixe) + `en` (`/en/...`). Base URL : `process.env.NEXT_PUBLIC_SITE_URL`
(via `websiteUrl`). Valeurs SEO par défaut : hook `useDefaultSeoValues()` (`configs/siteSettings.ts`) → `DefaultSeoProps`.

---

## 2. La couche « meta »

### 2.1 `getCanonicalUrl` — la source unique

```ts
getCanonicalUrl({ baseUrl, asPath, locale, defaultLocale, page }): string
```
- Préfixe la locale si `locale !== defaultLocale` (`/en`), sinon rien (fr = défaut).
- **Strippe query + hash.**
- Ré-ajoute `?page=N` uniquement si `page > 1` (pagination crawlable auto-canonique).

Aucune page ne hand-build son canonical : elle passe par `SEO.Page` → `getCanonicalUrl`.

### 2.2 `DefaultSeo` (rendu 1× dans `_app`)

Invariants seulement : `title`/`description`/`robots` par défaut, `og:site_name`, `og:type` = `website`,
`og:image`+`twitter:image` (absolus), twitter card, favicons, `<link rel="sitemap">`, viewport.
**N'émet PAS** `canonical` ni `og:url` (piège classique). `DefaultSeoProps` expose :
- `shareImage` — bannière **Open Graph** (`/images/og.png`, 1200×630).
- `logoImage` — **logo carré dédié** (`/images/logo-square.png`, ≥112px) pour `Organization.logo` + `Article.publisher.logo`. **Distinct** de la bannière OG.

### 2.3 `PageSeo` (`SEO.Page`) — par page

| Prop | Rôle |
|------|------|
| `templateTitle` | `"<X> \| <siteName>"` (sinon `title` → défaut) |
| `description`, `image` | override par page (`image` retombe sur `shareImage`) |
| `noRobots` / `withRobots` | `noindex` / `index, follow` (union exclusive) |
| `page` | pagination (`?page=N` sur canonical + hreflang) |
| `contentLanguage` | contenu mono-langue (voir §4) |
| `ogType` | override `og:type` (ex. `"article"`) |
| `articleDate` / `articleAuthor` | `article:published_time` / `author` |

canonical + `og:url` sont toujours identiques (`resolvedCanonical = props.canonical ?? canonicalUrl`).
Hreflang **gaté sur `hreflangLocales.length > 1`**.

---

## 3. JSON-LD : un composant testé par type

### 3.1 L'atome + l'anti-XSS (obligatoire)

`JSON.stringify` **n'échappe pas** `<` → un contenu admin avec `</script>` s'échappe du tag (XSS stocké). Seul sink :

```tsx
// JsonLd.tsx
export const serializeJsonLd = (data: object): string => JSON.stringify(data).replace(/</g, '\\u003c');
```

### 3.2 Le pattern « build pur co-localisé + composant fin »

Un fichier par type. La **fonction de build pure** (typée `schema-dts`) est unit-testée (node, sans DOM) ; le
**composant** câble `router`/config, mappe l'entité, rend `<JsonLd>`. Les gardes vivent **dans** le composant (`return null`).

### 3.3 Composants & gardes (ceux présents dans ce starter)

| Composant | @type | Emplacement | Garde |
|-----------|-------|-------------|-------|
| `OrganizationJsonLd` | `Organization` | `_app` (0 prop) | `return null` sans `websiteUrl` |
| `ArticleJsonLd` | `BlogPosting` | `blog/[slug]` | — |
| `BreadcrumbJsonLd` | `BreadcrumbList` | pages profondes | ≥2 items ; URLs absolues via `getCanonicalUrl` |

`OrganizationJsonLd` enrichit depuis `configs/siteConfig` : `sameAs` (profils sociaux réels — **pas** WhatsApp/Maps),
`address`, `email`, `telephone`. `logo = logoImage` (le carré dédié). `ArticleJsonLd` mappe le blogpost :
`extract`→description, `imageUrl`→image, `createdAt`→datePublished, `updatedAt`→dateModified, `lang`→inLanguage,
`author`/`publisher` = `siteName` (le blogpost n'a pas d'auteur).

> **Morts — NE PAS ajouter :** FAQ rich result, HowTo, `WebSite`+`SearchAction` (Sitelinks Searchbox). Pas de
> `Product`/`Event` dans ce starter (pas de contenu commerce/agenda).

Côté page :

```tsx
<OrganizationJsonLd />                                   // dans _app
<SEO.ArticleJsonLd article={blogpost} />                 // blog/[slug]
<SEO.BreadcrumbJsonLd items={[
  { name: t('breadcrumb.home'), path: '/' },
  { name: t('breadcrumb.blog'), path: '/blog' },
  { name: blogpost.title, path: router.asPath },
]} />
```

`BreadcrumbJsonLd` prend des `path` **relatifs** et dérive les URLs absolues locale-aware en interne.

---

## 4. Contenu mono-langue → `contentLanguage`

Un post de blog (slug unique, champ `lang`) servi aussi sous `/en` émettrait un canonical qui s'auto-référence
sur l'URL `/en` fantôme. **Correction :** `SEO.Page` reçoit `contentLanguage={blogpost.lang}` → canonical **forcé
sur la langue du contenu** et **aucun hreflang** émis (c'est le canonical qui dédoublonne le jumeau `/en`). Le
hreflang est aussi gaté sur `hreflangLocales.length > 1` (protège tout consommateur mono-locale).

Le **sitemap** applique la même logique : les posts sont émis en **entrée mono-locale** (leur `lang`).

---

## 5. Robots, sitemap, vrais 404, pagination crawlable

- **noindex** : via `noRobots` sur `PageSeo` (ex. `404`). `robots.txt` (fichier statique `public/robots.txt`)
  autorise tout sauf `/404` et pointe le sitemap (URL absolue = valeur par projet, comme les assets OG).
- **Sitemap dynamique** (`pages/sitemap.xml.tsx`, SSR) : routes statiques **indexables uniquement** en multi-locale
  (fr/en + `x-default`) + **posts blog en mono-locale**.
- **Vrai 404** : slug inexistant → `getServerSideProps` renvoie `{ notFound: true }`. `prefetchQuery` **avale** les
  erreurs, donc on détecte l'absence dans le `dehydratedState` :

```ts
const hasBlogpost = dehydratedState?.queries.some(
  q => q.queryKey[0] === 'blogpost' && q.queryKey[1] === slug && q.state.data,
);
if (!hasBlogpost) return { notFound: true };
```
> ⚠️ La `queryKey` du check **doit** matcher exactement celle de `prefetchBlogpostGetOne` (`['blogpost', slug]`) —
> sinon **toutes** les pages valides tombent en 404.

- **Pagination blog crawlable** : l'état vit dans l'URL (`?page=N`), SSR-rendu. `blog/index` lit `parsePage(router.query.page)`,
  fetch `limit/offset`, calcule `totalPages` depuis le **`totalCount` backend**, passe `page={page}` à `SEO.Page`
  (canonical/hreflang portent `?page=N`), et 404 au-delà de la dernière page. Le backend `GetBlogposts` renvoie
  `{ blogposts, totalCount }` via `Promise.all([findAll, countFindAll])` (repo `buildFindAllQuery` + `findAll` +
  `countFindAll`, jamais `getManyAndCount`). Après toute modif de ce contrat → `pnpm generate-sdk`.

---

## 6. `og:type`, logo, GEO

- `og:type` par défaut = `website` ; les posts blog passent `ogType="article"` (+ `article:published_time`).
- `Organization.logo` / `publisher.logo` = **logo carré** (`logoImage`), jamais la bannière OG.
- **GEO (AI Overviews / ChatGPT / Perplexity) :** levier n°1 = **SSR** (les crawlers IA n'exécutent pas le JS).
  Le JSON-LD aide la compréhension d'entité (Google/Bing). `llms.txt` = mythe, ne pas investir.
- Les assets `/images/og.png` + `/images/logo-square.png` sont des **placeholders générés** — à remplacer par les
  vrais visuels de marque par projet.

---

## 7. Tests

- Chaque `build*JsonLd` a un `.test.ts` node (sérialise → parse → assert).
- `PageSeo.test.tsx` (jsdom + `next-router-mock`) couvre canonical/hreflang/réciprocité/pagination + `contentLanguage` + `ogType`.
- `DefaultSeo.test.tsx` verrouille l'absence de canonical/`og:url` racine.
- `serializeJsonLd` : test anti-XSS (`</script>` échappé).

Gate : `pnpm test` (webapp) + `pnpm typecheck:wa` + `pnpm build:wa` ; backend `pnpm test:be && pnpm build:be`.

---

## 8. Checklist d'alignement

- [ ] `getCanonicalUrl` = seule source canonical/og:url/hreflang ; aucun canonical hand-buildé.
- [ ] `PageSeo` seul émetteur hreflang ; `DefaultSeo` sans canonical/og:url racine ; `og:type` = `website`.
- [ ] hreflang gaté sur `hreflangLocales.length > 1` ; contenu mono-langue → `contentLanguage` + sitemap mono-locale.
- [ ] JSON-LD : `serializeJsonLd` partout ; un composant testé par type ; gardes `return null` ; zéro donnée fabriquée.
- [ ] `Organization.logo` = logo carré (`logoImage`) ; `sameAs` = vrais profils.
- [ ] Sitemap = URLs indexables uniquement ; slug inexistant → `notFound` (queryKey vérifiée) ; posts blog en mono-locale.
- [ ] Pagination blog via `?page=N` + `totalCount` backend ; SDK régénéré après le contrat.
