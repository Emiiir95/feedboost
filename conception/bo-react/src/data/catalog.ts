// Données seed complémentaires (par boutique) pour les modules
// Arborescence / Collections / Articles.

export type Category = { id: string; name: string; count: number; children?: Category[] };

export const categoriesByBoutique: Record<string, Category[]> = {
  demo: [
    {
      id: 'c-homme',
      name: 'Homme',
      count: 24,
      children: [
        { id: 'c-homme-tshirt', name: 'T-shirts', count: 12 },
        { id: 'c-homme-pant', name: 'Pantalons', count: 7 },
        { id: 'c-homme-pull', name: 'Pulls', count: 5 },
      ],
    },
    {
      id: 'c-femme',
      name: 'Femme',
      count: 18,
      children: [
        { id: 'c-femme-tshirt', name: 'T-shirts', count: 10 },
        { id: 'c-femme-robe', name: 'Robes', count: 8 },
      ],
    },
    { id: 'c-acc', name: 'Accessoires', count: 8 },
  ],
  atelier: [
    {
      id: 'a-deco',
      name: 'Décoration',
      count: 14,
      children: [
        { id: 'a-deco-mur', name: 'Murale', count: 6 },
        { id: 'a-deco-lum', name: 'Luminaires', count: 8 },
      ],
    },
    { id: 'a-mobilier', name: 'Mobilier', count: 9 },
  ],
};

export type Collection = {
  id: string;
  title: string;
  productCount: number;
  type: 'manual' | 'smart';
};

export const collectionsByBoutique: Record<string, Collection[]> = {
  demo: [
    { id: 'col-ete', title: 'Collection Été', productCount: 18, type: 'smart' },
    { id: 'col-nouveau', title: 'Nouveautés', productCount: 12, type: 'manual' },
    { id: 'col-promo', title: 'Promotions', productCount: 7, type: 'smart' },
  ],
  atelier: [{ id: 'col-artisan', title: 'Fait main', productCount: 9, type: 'manual' }],
};

export type Article = {
  id: string;
  title: string;
  status: 'published' | 'draft';
  date: string;
};

export const articlesByBoutique: Record<string, Article[]> = {
  demo: [
    { id: 'art-1', title: 'Comment choisir la bonne taille de t-shirt', status: 'published', date: '12 août 2026' },
    { id: 'art-2', title: 'Guide des matières techniques pour le sport', status: 'published', date: '4 août 2026' },
    { id: 'art-3', title: 'Tendances été : les coupes oversize', status: 'draft', date: '—' },
  ],
  atelier: [
    { id: 'art-4', title: "L'artisanat au service de la déco", status: 'published', date: '1 août 2026' },
  ],
};
