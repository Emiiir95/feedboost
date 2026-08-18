import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/shadcn/badge';

const countryCodeToTranslationKey = {
  fr: 'data.french',
  tr: 'data.turkish',
  en: 'data.english',
  zz: 'common.unknown',
};

export const CountryCodeToEmoji = (countryCode: string) => {
  const { t } = useTranslation();

  return (
    <Badge variant="outline">
      {t(countryCodeToTranslationKey[countryCode as keyof typeof countryCodeToTranslationKey])}
    </Badge>
  );
};
