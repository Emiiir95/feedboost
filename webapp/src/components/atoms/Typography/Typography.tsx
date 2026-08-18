import { cn } from '@/lib/utils';

type Variant = 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'small';
type Tag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span' | 'div';

interface TypographyProps {
  children: React.ReactNode;
  variant?: Variant;
  as?: Tag;
  className?: string;
  html?: boolean;
}

const VARIANT_STYLES: Record<Variant, string> = {
  h1: 'text-3xl md:text-4xl font-bold',
  h2: 'text-2xl md:text-3xl font-semibold',
  h3: 'text-xl md:text-2xl font-semibold',
  h4: 'text-lg md:text-xl font-medium',
  body: 'text-base',
  small: 'text-sm text-muted-foreground',
};

const VARIANT_TAG: Record<Variant, Tag> = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  body: 'p',
  small: 'p',
};

export const Typography = ({
  children,
  variant = 'body',
  as,
  className,
  html = false,
}: TypographyProps) => {
  const Component = as || VARIANT_TAG[variant];
  const styles = cn(VARIANT_STYLES[variant], className);

  if (html && typeof children === 'string') {
    return <Component className={styles} dangerouslySetInnerHTML={{ __html: children }} />;
  }

  return <Component className={styles}>{children}</Component>;
};
