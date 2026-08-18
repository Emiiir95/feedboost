import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import { Icon } from '../icons/Icon';
import { Thumb } from '../components/ui/Thumb';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useStore, useCurrentProducts } from '../store/store';
import type { ProductStatus } from '../data/products';
import './products.css';

const TABS: { key: string; label: string; status?: ProductStatus }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'active', label: 'Actif', status: 'active' },
  { key: 'draft', label: 'Brouillon', status: 'draft' },
  { key: 'archived', label: 'Archivé', status: 'archived' },
];

type SortMode = 'none' | 'az' | 'za' | 'modified';
const SORT_LABEL: Record<SortMode, string> = {
  none: 'Tri par défaut',
  az: 'Titre A → Z',
  za: 'Titre Z → A',
  modified: 'Modifiés d’abord',
};

export function ProductsPage() {
  const navigate = useNavigate();
  const { currentBoutique, addProduct, deleteProducts, setStatus, generateText, toast } = useStore();
  const all = useCurrentProducts();

  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sort, setSort] = useState<SortMode>('none');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const activeTab = TABS.find((t) => t.key === tab);
    let list = all.filter((p) => (activeTab?.status ? p.status === activeTab.status : true));
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((p) => p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    if (sort === 'az') list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'za') list = [...list].sort((a, b) => b.title.localeCompare(a.title));
    else if (sort === 'modified') list = [...list].sort((a, b) => Number(b.modified) - Number(a.modified));
    return list;
  }, [all, tab, query, sort]);

  const visibleIds = filtered.map((p) => p.id);
  const selectedVisible = visibleIds.filter((id) => selected.has(id));
  const allSelected = filtered.length > 0 && selectedVisible.length === filtered.length;
  const hasSelection = selectedVisible.length > 0;

  const toggleAll = () =>
    setSelected(allSelected ? new Set() : new Set(visibleIds));
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  const clearSelection = () => setSelected(new Set());

  const cycleSort = () => {
    const order: SortMode[] = ['none', 'az', 'za', 'modified'];
    const nextMode = order[(order.indexOf(sort) + 1) % order.length];
    setSort(nextMode);
    toast(SORT_LABEL[nextMode], 'info');
  };

  const bulkDelete = () => {
    deleteProducts(selectedVisible);
    clearSelection();
  };
  const bulkPublish = () => {
    setStatus(selectedVisible, 'active');
    toast(`${selectedVisible.length} produit(s) publié(s)`, 'success');
    clearSelection();
  };
  const bulkGenerate = () => {
    for (const id of selectedVisible) {
      if (!generateText(id)) break;
    }
  };

  return (
    <>
      <TopBar crumbs={[{ label: currentBoutique.name, muted: true }, { label: 'Produits' }]} />

      <div className="page">
        {/* En-tête */}
        <div className="page__head">
          <div>
            <h1 className="page__title">
              Produits <span className="page__count">({filtered.length})</span>
              <button
                className="sb-iconbtn page__refresh"
                type="button"
                aria-label="Rafraîchir"
                onClick={() => toast('Liste actualisée', 'info')}
              >
                <Icon name="refresh" size={16} />
              </button>
            </h1>
            <p className="page__sub">
              {currentBoutique.name} · {currentBoutique.domain}
            </p>
          </div>
          <button
            className="btn btn--gold"
            type="button"
            onClick={() => navigate(`/produits/${addProduct()}`)}
          >
            <Icon name="plus" size={16} />
            <span>Ajouter Produit</span>
          </button>
        </div>

        {/* Onglets + outils */}
        <div className="tabs">
          <div className="tabs__list">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={`tabs__tab${tab === t.key ? ' is-active' : ''}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="tabs__tools">
            {searchOpen && (
              <input
                className="tabs__search"
                autoFocus
                placeholder="Rechercher…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
            <button
              className={`sb-iconbtn${searchOpen ? ' is-on' : ''}`}
              type="button"
              aria-label="Rechercher"
              onClick={() => {
                setSearchOpen((v) => !v);
                if (searchOpen) setQuery('');
              }}
            >
              <Icon name="search" size={17} />
            </button>
            <button
              className="sb-iconbtn"
              type="button"
              aria-label="Filtrer"
              onClick={() => toast('Filtres avancés (à venir)', 'info')}
            >
              <Icon name="filter" size={17} />
            </button>
            <button
              className={`sb-iconbtn${sort !== 'none' ? ' is-on' : ''}`}
              type="button"
              aria-label="Trier"
              title={SORT_LABEL[sort]}
              onClick={cycleSort}
            >
              <Icon name="sort" size={17} />
            </button>
          </div>
        </div>

        {/* Barre de sélection groupée */}
        <div className="bulk">
          <label className="bulk__select">
            <input
              type="checkbox"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = hasSelection && !allSelected;
              }}
              onChange={toggleAll}
            />
            <span>{selectedVisible.length} sélectionné(s)</span>
          </label>
          <div className="bulk__actions">
            <button className="btn btn--ghost" type="button" disabled={!hasSelection} onClick={bulkDelete}>
              <Icon name="delete" size={16} />
              <span>Supprimer</span>
            </button>
            <button className="btn btn--ghost" type="button" disabled={!hasSelection} onClick={bulkPublish}>
              <Icon name="publish" size={16} />
              <span>Publier</span>
            </button>
            <button className="btn btn--gold" type="button" disabled={!hasSelection} onClick={bulkGenerate}>
              <Icon name="generation" size={16} />
              <span>Générer</span>
              <Icon name="chevronDown" size={14} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="dt">
          {filtered.length === 0 && (
            <div className="dt__empty">Aucun produit ne correspond.</div>
          )}
          {filtered.map((p) => (
            <div
              key={p.id}
              className="dt__row"
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/produits/${p.id}`)}
            >
              <label className="dt__check" onClick={(e) => e.stopPropagation()}>
                <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} />
              </label>
              <Thumb hue={p.hue} />
              <span className="dt__title">{p.title}</span>
              <StatusBadge status={p.status} />
              <span className="dt__sku">{p.sku}</span>
              <span className="dt__mod">{p.modified ? 'Modifié' : 'Non modifié'}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
