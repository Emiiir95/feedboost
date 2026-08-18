import type { IconKey } from '../icons';

/** Marque — centralisée pour rebrander facilement (Feedboost / autre). */
export const brand = {
  name: 'Feedboost',
};

export type Boutique = {
  id: string;
  name: string;
  domain: string;
  status: 'connected' | 'disconnected' | 'error';
};

/** Boutiques connectées de l'utilisateur (« 2 boutiques »). */
export const boutiques: Boutique[] = [
  { id: 'demo', name: 'Demo', domain: 'demo-8oovlgg0.myshopify.com', status: 'connected' },
  { id: 'atelier', name: 'Atelier Nord', domain: 'atelier-nord.myshopify.com', status: 'connected' },
];

/** Boutique active initiale affichée dans le sélecteur. */
export const currentBoutiqueId = 'demo';

export type NavItem = {
  id: string;
  label: string;
  icon: IconKey;
  path: string;
  badge?: number;
};

/** Navigation « catalogue » de la boutique. */
export const navMain: NavItem[] = [
  { id: 'arborescence', label: 'Arborescence', icon: 'tree', path: '/arborescence' },
  { id: 'collections', label: 'Collections', icon: 'collection', path: '/collections' },
  { id: 'produits', label: 'Produits', icon: 'product', path: '/produits' },
  { id: 'articles', label: 'Articles', icon: 'blog', path: '/articles' },
];

/** Section « Opérations ». */
export const navOps: NavItem[] = [
  { id: 'generations', label: 'Générations', icon: 'generation', path: '/generations' },
];

/** Compte utilisateur. */
export const user = {
  name: 'Demo Feedboost',
  email: 'demo@feedboost.io',
};

/** Solde de crédits de génération. */
export const credits = {
  balance: 160,
};

export type CreditPack = {
  id: string;
  credits: number;
  price: string;
  tag?: string;
};

/** Packs de crédits proposés à l'achat. */
export const creditPacks: CreditPack[] = [
  { id: 'pack-100', credits: 100, price: '9 €' },
  { id: 'pack-500', credits: 500, price: '39 €', tag: 'Populaire' },
  { id: 'pack-1000', credits: 1000, price: '69 €', tag: 'Meilleur prix' },
];
