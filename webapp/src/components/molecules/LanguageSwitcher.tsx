import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { setCookie } from '@/utils/cookie';
import { useQueryClient } from '@tanstack/react-query';

const LANGUAGE_CONFIG = {
  fr: { name: 'Francais', flag: '🇫🇷' },
  en: { name: 'English', flag: '🇬🇧' },
};

interface Props {
  className?: string;
}

export function LanguageSwitcher({ className }: Props) {
  const router = useRouter();
  const { locale, asPath } = router;
  const [showSelect, setShowSelect] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const availableLanguages = (router.locales || ['fr', 'en']) as Array<keyof typeof LANGUAGE_CONFIG>;
  const currentLang = LANGUAGE_CONFIG[locale as keyof typeof LANGUAGE_CONFIG] || LANGUAGE_CONFIG.fr;

  const handleChangeLanguage = (newLocale: string) => {
    setShowSelect(false);
    setCookie('NEXT_LOCALE', newLocale);
    queryClient.invalidateQueries({});
    router.push(asPath, asPath, { locale: newLocale });
  };

  useEffect(() => {
    if (locale) {
      setCookie('NEXT_LOCALE', locale);
    }
  }, [locale]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSelect(false);
      }
    };
    if (showSelect) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSelect]);

  return (
    <div className={cn('relative inline-block', className)} ref={dropdownRef}>
      <button
        onClick={() => setShowSelect(!showSelect)}
        className="flex items-center gap-2 h-9 px-3 rounded-md hover:bg-accent transition-colors"
      >
        <span className="text-lg">{currentLang.flag}</span>
        <span className="text-sm font-medium">{currentLang.name}</span>
        <ChevronDown className={cn('h-4 w-4 transition-transform', showSelect && 'rotate-180')} />
      </button>

      {showSelect && (
        <div className="absolute top-full right-0 mt-1 bg-popover border rounded-md shadow-lg py-1 z-50 min-w-[140px]">
          {availableLanguages.map(lang => {
            const config = LANGUAGE_CONFIG[lang];
            if (!config) return null;
            return (
              <button
                key={lang}
                onClick={() => handleChangeLanguage(lang)}
                className={cn(
                  'flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-accent transition-colors',
                  locale === lang && 'bg-accent'
                )}
              >
                <span className="text-lg">{config.flag}</span>
                <span>{config.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
