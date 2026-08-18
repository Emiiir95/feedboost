import { useNavigate } from 'react-router-dom';
import { TopBar } from '../components/layout/TopBar';
import { Icon } from '../icons/Icon';
import { useStore } from '../store/store';
import './products.css';
import './module.css';

export function GenerationsPage() {
  const navigate = useNavigate();
  const { currentBoutique, generations } = useStore();
  const list = generations.filter((g) => g.boutiqueId === currentBoutique.id);

  return (
    <>
      <TopBar crumbs={[{ label: currentBoutique.name, muted: true }, { label: 'Générations' }]} />
      <div className="page">
        <div className="page__head">
          <div>
            <h1 className="page__title">
              Générations <span className="page__count">({list.length})</span>
            </h1>
            <p className="page__sub">Historique des générations de contenu (texte &amp; images)</p>
          </div>
        </div>

        <div className="mod-list">
          {list.map((g) => (
            <div
              className="mod-row"
              key={g.id}
              role="button"
              tabIndex={0}
              style={{ cursor: 'pointer' }}
              onClick={() => navigate(`/produits/${g.productId}`)}
            >
              <span className="gen-kind">
                <Icon name={g.kind === 'image' ? 'image' : 'generation'} size={14} />
                {g.kind === 'image' ? 'Image' : 'Description'}
              </span>
              <div className="mod-row__main">
                <div className="mod-row__title">{g.productTitle}</div>
                <div className="mod-row__sub">Terminé</div>
              </div>
              <span className="gen-cost">-{g.cost} crédits</span>
            </div>
          ))}
          {list.length === 0 && (
            <div className="dt__empty">
              Aucune génération pour le moment. Lancez « Générer » sur une fiche produit.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
