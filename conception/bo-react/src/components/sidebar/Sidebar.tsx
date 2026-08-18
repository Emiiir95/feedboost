import { useState } from 'react';
import './sidebar.css';
import { ShopSelector } from './ShopSelector';
import { NavItem } from './NavItem';
import { AffiliateCard } from './AffiliateCard';
import { UserAccount } from './UserAccount';
import { navMain, navOps, activeNavId } from '../../data/config';

export function Sidebar() {
  const [active, setActive] = useState(activeNavId);

  return (
    <aside className="sb">
      <span className="sb-label">Boutiques</span>
      <ShopSelector />

      <nav className="sb-nav" style={{ marginTop: 10 }}>
        {navMain.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            active={active === item.id}
            onClick={setActive}
          />
        ))}
      </nav>

      <span className="sb-label">Opérations</span>
      <nav className="sb-nav">
        {navOps.map((item) => (
          <NavItem
            key={item.id}
            item={item}
            active={active === item.id}
            onClick={setActive}
          />
        ))}
      </nav>

      <div className="sb-spacer" />

      <AffiliateCard />
      <UserAccount />
    </aside>
  );
}
