import { useLocation, useNavigate } from 'react-router-dom';
import './sidebar.css';
import { ShopSelector } from './ShopSelector';
import { NavItem } from './NavItem';
import { AffiliateCard } from './AffiliateCard';
import { UserAccount } from './UserAccount';
import { navMain, navOps } from '../../data/config';
import { useStore } from '../../store/store';

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { generations } = useStore();

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const badgeFor = (id: string) => (id === 'generations' ? generations.length : undefined);

  return (
    <aside className="sb">
      <span className="sb-label">Boutiques</span>
      <ShopSelector />

      <nav className="sb-nav" style={{ marginTop: 10 }}>
        {navMain.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            active={isActive(item.path)}
            onClick={() => navigate(item.path)}
          />
        ))}
      </nav>

      <span className="sb-label">Opérations</span>
      <nav className="sb-nav">
        {navOps.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            active={isActive(item.path)}
            badge={badgeFor(item.id)}
            onClick={() => navigate(item.path)}
          />
        ))}
      </nav>

      <div className="sb-spacer" />

      <AffiliateCard />
      <UserAccount />
    </aside>
  );
}
