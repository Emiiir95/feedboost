import type { CSSProperties } from 'react';
import { Icons, type IconKey } from './index';

type IconProps = {
  name: IconKey;
  size?: number;
  color?: string;
  style?: CSSProperties;
};

/**
 * Rend une icône Polaris (viewBox 20x20, fill: currentColor) à la taille voulue.
 */
export function Icon({ name, size = 20, color, style }: IconProps) {
  const Svg = Icons[name];
  return (
    <span
      style={{
        display: 'inline-flex',
        width: size,
        height: size,
        color,
        flex: '0 0 auto',
        ...style,
      }}
    >
      <Svg width={size} height={size} fill="currentColor" />
    </span>
  );
}
