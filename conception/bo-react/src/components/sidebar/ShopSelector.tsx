import { Icon } from '../../icons/Icon';
import { boutiques, currentBoutiqueId } from '../../data/config';

export function ShopSelector() {
  const current = boutiques.find((b) => b.id === currentBoutiqueId) ?? boutiques[0];
  const connectedCount = boutiques.filter((b) => b.status === 'connected').length;

  return (
    <div className="sb-shop">
      <span className="sb-shop__icon">
        <Icon name="store" size={20} />
      </span>

      <div className="sb-shop__text">
        <span className="sb-shop__name">{current.name}</span>
        <span className="sb-shop__count">
          {connectedCount} {connectedCount > 1 ? 'boutiques' : 'boutique'}
        </span>
      </div>

      <div className="sb-shop__actions">
        <button className="sb-iconbtn" type="button" aria-label="Changer de boutique">
          <Icon name="select" size={18} />
        </button>
        <button className="sb-iconbtn" type="button" aria-label="Réglages de la boutique">
          <Icon name="settings" size={18} />
        </button>
      </div>
    </div>
  );
}
