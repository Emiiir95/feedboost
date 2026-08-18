export type ProductStatus = 'active' | 'draft' | 'archived';

export type Product = {
  id: string;
  boutiqueId: string;
  title: string;
  slug: string;
  status: ProductStatus;
  sku: string;
  vendor: string;
  modified: boolean;
  /** teinte du placeholder d'image (pas d'assets réels dans le prototype) */
  hue: number;
  description: string;
  wordCount: number;
  imagesCount: number;
  sourcesCount: number;
  collections: string[];
  tags: string[];
  metafieldsCount: number;
};

const DESC = `SPECIFICATIONS
Applicable Scene: CASUAL
Applicable Season: summer
Brand Name: NONE
CN: Anhui
Choice: yes
Material: Polyester
Sleeve Length: Full
Collar: O-Neck
Fit: Slim Fit`;

function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

type Seed = {
  id: string;
  boutiqueId: string;
  title: string;
  slug: string;
  status: ProductStatus;
  sku: string;
  hue: number;
  images: number;
  metafields: number;
};

const SEEDS: Seed[] = [
  { id: 'p1', boutiqueId: 'demo', title: "Men's Tactical Cargo Pants 6XL Plus Size Outdoor Casual Sports Pants", slug: '/mens-tactical-cargo-pants-6xl-plus-size-outdoor-casual-sports-pants', status: 'active', sku: '14:193;200007763:200007764', hue: 210, images: 4, metafields: 4 },
  { id: 'p2', boutiqueId: 'demo', title: "Alpha America Tough Guy Style Men's Quick-drying Long Sleeve T-Shirts For Gym Training Exercise Soft Strentchy Comfy Lightweight", slug: '/alpha-america-tough-guy-style-mens-quick-drying-long-sleeve-t-shirts-for-gym-training-exercise-soft-strentchy-comfy-lightweight', status: 'active', sku: '14:350850#CTZ16060;5:100014064', hue: 0, images: 4, metafields: 4 },
  { id: 'p3', boutiqueId: 'demo', title: "Men's Round Neck Long Sleeve Knit T-Shirt Solid Color Pullover Sweater", slug: '/mens-round-neck-long-sleeve-knit-t-shirt-solid-color-pullover-sweater', status: 'draft', sku: '14:193;5:361385', hue: 260, images: 3, metafields: 3 },
  { id: 'p4', boutiqueId: 'demo', title: "Men's Round Neck Long Sleeve Knit T-Shirt Solid Color Pullover Sweater", slug: '/mens-round-neck-long-sleeve-knit-t-shirt-solid-color-pullover-sweater-2', status: 'active', sku: '14:200002984;5:4182', hue: 350, images: 3, metafields: 3 },
  { id: 'p5', boutiqueId: 'demo', title: 'WAVLATII Oversized Summer T Shirts for Women Men Brown Casual Tee', slug: '/wavlatii-oversized-summer-t-shirts-for-women-men-brown-casual-tee', status: 'archived', sku: '14:29;5:4182', hue: 40, images: 4, metafields: 2 },
  { id: 'p6', boutiqueId: 'demo', title: 'Men T Shirt New Summer Tops Solid Color Commute Classics Blank Tee', slug: '/men-t-shirt-new-summer-tops-solid-color-commute-classics-blank-tee', status: 'active', sku: '14:29;5:4182', hue: 150, images: 2, metafields: 2 },
  { id: 'p7', boutiqueId: 'atelier', title: 'M-8XL Oversized Tshirts New Korean T-shirt Loose Summer Enlarged Tee', slug: '/m-8xl-oversized-tshirts-new-korean-t-shirt-loose-summer-enlarged-tee', status: 'draft', sku: '14:193;5:361385', hue: 20, images: 4, metafields: 4 },
  { id: 'p8', boutiqueId: 'atelier', title: 'M-8XL Oversized Tshirts New Korean T-shirt Loose Summer Enlarged Tee', slug: '/m-8xl-oversized-tshirts-new-korean-t-shirt-loose-summer-enlarged-tee-2', status: 'active', sku: '14:29;5:200661036', hue: 300, images: 3, metafields: 3 },
  { id: 'p9', boutiqueId: 'atelier', title: 'Men T Shirt New Summer Tops Solid Color Commute Classics Blank Tee', slug: '/men-t-shirt-new-summer-tops-solid-color-commute-classics-blank-tee-2', status: 'archived', sku: '14:193;5:361385', hue: 190, images: 2, metafields: 2 },
];

export const seedProducts: Product[] = SEEDS.map((s) => ({
  id: s.id,
  boutiqueId: s.boutiqueId,
  title: s.title,
  slug: s.slug,
  status: s.status,
  sku: s.sku,
  vendor: s.boutiqueId === 'demo' ? 'Demo' : 'Atelier Nord',
  modified: false,
  hue: s.hue,
  description: DESC,
  wordCount: countWords(DESC),
  imagesCount: s.images,
  sourcesCount: s.images,
  collections: [],
  tags: [],
  metafieldsCount: s.metafields,
}));

export { countWords, DESC };
