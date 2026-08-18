import { Icon } from '../../icons/Icon';
import { brand } from '../../data/config';

export function AffiliateCard() {
  return (
    <div className="sb-aff">
      <div className="sb-aff__head">
        <span className="sb-aff__badge">
          <Icon name="megaphone" size={18} />
        </span>
        <p className="sb-aff__text">
          Gagnez de l'argent en recommandant {brand.name}.
        </p>
      </div>

      <button className="sb-aff__cta" type="button">
        <span>Devenir affilié</span>
        <Icon name="arrowExternal" size={16} />
      </button>
    </div>
  );
}
