import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../icons/Icon';
import { creditPacks } from '../../data/config';
import { useStore } from '../../store/store';

export function CreditsMenu({ balance }: { balance: number }) {
  const { buyCredits } = useStore();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(creditPacks[1]?.id ?? creditPacks[0].id);
  const ref = useRef<HTMLDivElement>(null);

  const handleBuy = () => {
    const pack = creditPacks.find((p) => p.id === selected);
    if (pack) buyCredits(pack.credits);
    setOpen(false);
  };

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
    <div className="credits" ref={ref}>
      <button
        className="tb__credits"
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Crédits — voir et acheter"
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="credits" size={15} />
        <span>{balance}</span>
      </button>

      {open && (
        <div className="credits__pop" role="dialog" aria-label="Crédits">
          <div className="credits__balance">
            <span className="credits__balnum">
              <Icon name="credits" size={18} />
              {balance}
            </span>
            <span className="credits__ballbl">crédits disponibles</span>
          </div>

          <div className="credits__packs">
            {creditPacks.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`credits__pack${selected === p.id ? ' is-selected' : ''}`}
                onClick={() => setSelected(p.id)}
              >
                <span className="credits__packleft">
                  <span className="credits__packcredits">
                    <Icon name="credits" size={14} /> {p.credits} crédits
                  </span>
                  {p.tag && <span className="credits__packtag">{p.tag}</span>}
                </span>
                <span className="credits__packprice">{p.price}</span>
              </button>
            ))}
          </div>

          <button className="btn btn--gold btn--block" type="button" onClick={handleBuy}>
            <Icon name="plus" size={15} />
            <span>Acheter des crédits</span>
          </button>
          <p className="credits__note">Les crédits servent aux générations (texte & images).</p>
        </div>
      )}
    </div>
  );
}
