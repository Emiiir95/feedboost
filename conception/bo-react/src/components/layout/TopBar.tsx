import { Fragment } from 'react';
import { Icon } from '../../icons/Icon';
import { CreditsMenu } from './CreditsMenu';
import { useTheme } from '../../hooks/useTheme';
import { useStore } from '../../store/store';
import './topbar.css';

export type Crumb = { label: string; muted?: boolean };

export function TopBar({ crumbs }: { crumbs: Crumb[] }) {
  const { theme, toggle } = useTheme();
  const { credits } = useStore();

  return (
    <header className="tb">
      <div className="tb__left">
        <button className="sb-iconbtn" type="button" aria-label="Réduire la barre latérale">
          <Icon name="panelToggle" size={18} />
        </button>
        <nav className="tb__crumbs">
          {crumbs.map((c, i) => (
            <Fragment key={i}>
              {i > 0 && <span className="tb__sep">›</span>}
              <span className={`tb__crumb${c.muted ? ' is-muted' : ''}`}>{c.label}</span>
            </Fragment>
          ))}
        </nav>
      </div>

      <div className="tb__right">
        <CreditsMenu balance={credits} />
        <button
          className="sb-iconbtn"
          type="button"
          onClick={toggle}
          aria-label={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'}
          title={theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
        </button>
      </div>
    </header>
  );
}
