import { Icon } from '../../icons/Icon';
import type { NavItem as NavItemType } from '../../data/config';

type Props = {
  item: NavItemType;
  active?: boolean;
  badge?: number;
  onClick?: () => void;
};

export function NavItem({ item, active, badge, onClick }: Props) {
  return (
    <button
      type="button"
      className={`sb-item${active ? ' is-active' : ''}`}
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
    >
      <Icon name={item.icon} size={19} />
      <span className="sb-item__label">{item.label}</span>
      {badge != null && badge > 0 && <span className="sb-badge">{badge}</span>}
    </button>
  );
}
