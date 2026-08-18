import { t } from 'i18next';

export function pagesTranslatedName(pageName: string) {
  switch (pageName) {
    case 'home':
      return t('pagesName.home');
    case 'about':
      return t('pagesName.about');
    case 'aboutOrganization':
      return t('pagesName.aboutOrganization');
    case 'aboutFinance':
      return t('pagesName.aboutFinance');
    case 'aboutRapport':
      return t('pagesName.aboutRapport');
    case 'volunteer':
      return t('pagesName.volunteer');
    case 'legal':
      return t('pagesName.legal');
    case 'privacy':
      return t('pagesName.privacy');
    default:
      return pageName;
  }
}
