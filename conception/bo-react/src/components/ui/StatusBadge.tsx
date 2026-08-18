import type { ProductStatus } from '../../data/products';

const MAP: Record<ProductStatus, { label: string; cls: string }> = {
  active: { label: 'Actif', cls: 'badge--green' },
  draft: { label: 'Brouillon', cls: 'badge--gray' },
  archived: { label: 'Archivé', cls: 'badge--gray' },
};

export function StatusBadge({ status }: { status: ProductStatus }) {
  const s = MAP[status];
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}
