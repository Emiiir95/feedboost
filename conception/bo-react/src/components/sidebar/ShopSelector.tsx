import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../icons/Icon';
import { useStore } from '../../store/store';

export function ShopSelector() {
  const { boutiques, currentBoutique, selectBoutique, toast } = useStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const connectedCount = boutiques.filter((b) => b.status === 'connected').length;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="sb-shop-wrap" ref={ref}>
      <div className="sb-shop">
        <span className="sb-shop__icon">
          <Icon name="store" size={20} />
        </span>

        <div className="sb-shop__text">
          <span className="sb-shop__name">{currentBoutique.name}</span>
          <span className="sb-shop__count">
            {connectedCount} {connectedCount > 1 ? 'boutiques' : 'boutique'}
          </span>
        </div>

        <div className="sb-shop__actions">
          <button
            className="sb-iconbtn"
            type="button"
            aria-label="Changer de boutique"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name="select" size={18} />
          </button>
          <button
            className="sb-iconbtn"
            type="button"
            aria-label="Réglages de la boutique"
            onClick={() => toast('Réglages boutique (à venir)', 'info')}
          >
            <Icon name="settings" size={18} />
          </button>
        </div>
      </div>

      {open && (
        <div className="sb-shop__menu" role="listbox">
          {boutiques.map((b) => (
            <button
              key={b.id}
              type="button"
              role="option"
              aria-selected={b.id === currentBoutique.id}
              className={`sb-shop__opt${b.id === currentBoutique.id ? ' is-active' : ''}`}
              onClick={() => {
                selectBoutique(b.id);
                setOpen(false);
                toast(`Boutique : ${b.name}`, 'info');
              }}
            >
              <Icon name="store" size={16} />
              <span className="sb-shop__opttext">
                <span className="sb-shop__optname">{b.name}</span>
                <span className="sb-shop__optdomain">{b.domain}</span>
              </span>
              {b.id === currentBoutique.id && <Icon name="check" size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
