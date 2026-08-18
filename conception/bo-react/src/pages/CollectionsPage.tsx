import { TopBar } from '../components/layout/TopBar';
import { Icon } from '../icons/Icon';
import { useStore } from '../store/store';
import { collectionsByBoutique } from '../data/catalog';
import './products.css';
import './module.css';

export function CollectionsPage() {
  const { currentBoutique, toast } = useStore();
  const collections = collectionsByBoutique[currentBoutique.id] ?? [];

  return (
    <>
      <TopBar crumbs={[{ label: currentBoutique.name, muted: true }, { label: 'Collections' }]} />
      <div className="page">
        <div className="page__head">
          <div>
            <h1 className="page__title">
              Collections <span className="page__count">({collections.length})</span>
            </h1>
            <p className="page__sub">
              {currentBoutique.name} · {currentBoutique.domain}
            </p>
          </div>
          <button className="btn btn--gold" type="button" onClick={() => toast('Nouvelle collection (à venir)', 'info')}>
            <Icon name="plus" size={16} />
            <span>Créer une collection</span>
          </button>
        </div>

        <div className="mod-list">
          {collections.map((c) => (
            <div className="mod-row" key={c.id}>
              <span className="mod-row__icon">
                <Icon name="collection" size={20} />
              </span>
              <div className="mod-row__main">
                <div className="mod-row__title">{c.title}</div>
                <div className="mod-row__sub">
                  {c.type === 'smart' ? 'Automatique' : 'Manuelle'}
                </div>
              </div>
              <span className="mod-row__meta">{c.productCount} produits</span>
            </div>
          ))}
          {collections.length === 0 && <div className="dt__empty">Aucune collection.</div>}
        </div>
      </div>
    </>
  );
}
