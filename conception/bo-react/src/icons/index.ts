/**
 * Icônes du back-office — réutilisation des icônes Shopify (Polaris).
 * Centralisées ici avec des noms sémantiques : si un nom Polaris change,
 * on ne corrige qu'à un seul endroit.
 *
 * @see https://polaris-icons.shopify.com/
 */
import {
  StoreIcon,
  SettingsIcon,
  SelectIcon,
  ProductIcon,
  CollectionIcon,
  BlogIcon,
  MenuHorizontalIcon,
  MagicIcon,
  MegaphoneIcon,
  ArrowDiagonalIcon,
  ExitIcon,
} from '@shopify/polaris-icons';

export const Icons = {
  store: StoreIcon,
  settings: SettingsIcon,
  select: SelectIcon,
  product: ProductIcon,
  collection: CollectionIcon,
  blog: BlogIcon,
  tree: MenuHorizontalIcon,
  generation: MagicIcon,
  megaphone: MegaphoneIcon,
  arrowExternal: ArrowDiagonalIcon,
  logout: ExitIcon,
} as const;

export type IconKey = keyof typeof Icons;
