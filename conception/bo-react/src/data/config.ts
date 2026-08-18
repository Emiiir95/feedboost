import type { IconKey } from '../icons';

/** Marque — centralisée pour rebrander facilement (Feedboost / autre). */
export const brand = {
  name: 'Feedboost',
};

export type Boutique = {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'error';
};

/** Boutiques connectées de l'utilisateur (« 2 boutiques »). */
export const boutiques: Boutique[] = [
  { id: 'demo', name: 'Demo', status: 'connected' },
  { id: 'atelier', name: 'Atelier Nord', status: 'connected' },
];

/** Boutique active affichée dans le sélecteur. */
export const currentBoutiqueId = 'demo';

export type NavItem = {
  id: string;
  label: string;
  icon: IconKey;
  badge?: number;
};

/** Navigation « catalogue » de la boutique. */
export const navMain: NavItem[] = [
  { id: 'arborescence', label: 'Arborescence', icon: 'tree' },
  { id: 'collections', label: 'Collections', icon: 'collection' },
  { id: 'produits', label: 'Produits', icon: 'product' },
  { id: 'articles', label: 'Articles', icon: 'blog' },
];

/** Section « Opérations ». */
export const navOps: NavItem[] = [
  { id: 'generations', label: 'Générations', icon: 'generation', badge: 1 },
];

/** Item actif par défaut (maquette : Produits). */
export const activeNavId = 'produits';

/** Compte utilisateur. */
export const user = {
  name: 'Demo Feedboost',
  email: 'demo@feedboost.io',
};
