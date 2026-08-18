import { useStore } from '../../store/store';
import { Icon } from '../../icons/Icon';
import './toaster.css';

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  return (
    <div className="toaster">
      {toasts.map((t) => (
        <button
          key={t.id}
          className={`toast toast--${t.tone}`}
          type="button"
          onClick={() => dismissToast(t.id)}
        >
          <Icon
            name={t.tone === 'error' ? 'info' : t.tone === 'success' ? 'check' : 'info'}
            size={16}
          />
          <span>{t.message}</span>
        </button>
      ))}
    </div>
  );
}
