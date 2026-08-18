import { Icon } from '../../icons/Icon';

/**
 * Placeholder d'image produit (pas d'assets réels dans le prototype).
 * Teinte dérivée de `hue` pour différencier les lignes.
 */
export function Thumb({ hue, size = 44, radius = 8 }: { hue: number; size?: number; radius?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        flex: '0 0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, hsl(${hue} 18% 26%), hsl(${hue} 16% 16%))`,
        border: '1px solid var(--fb-border)',
        color: 'hsl(' + hue + ' 12% 60%)',
      }}
    >
      <Icon name="image" size={Math.round(size * 0.42)} />
    </div>
  );
}
