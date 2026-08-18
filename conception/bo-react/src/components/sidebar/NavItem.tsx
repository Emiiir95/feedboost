import { Icon } from '../../icons/Icon';
import type { NavItem as NavItemType } from '../../data/config';

type Props = {
  item: NavItemType;
  active?: boolean;
  onClick?: (id: string) => void;
};

export function NavItem({ item, active, onClick }: Props) {
  return (
    <button
      type="button"
      className={`sb-item${active ? ' is-active' : ''}`}
      aria-current={active ? 'page' : undefined}
      onClick={() => onClick?.(item.id)}
    >
      <Icon name={item.icon} size={19} />
      <span className="sb-item__label">{item.label}</span>
      {item.badge != null && <span className="sb-badge">{item.badge}</span>}
    </button>
  );
}
