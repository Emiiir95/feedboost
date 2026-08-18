import type { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Link from 'next/link';
import { PublicLayout } from '@/components/templates/PublicLayout';
import { Button } from '@/components/shadcn/button';
import { SEO } from '@/components/atoms/SEO';
import { useDefaultSeoValues } from '@/configs/siteSettings';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const defaultSeoValues = useDefaultSeoValues();

  return (
    <PublicLayout>
      <SEO.Page templateTitle={t('notFoundPage.heroTitle')} defaultMeta={defaultSeoValues} noRobots />

      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6">
        <p className="text-sm text-muted-foreground uppercase tracking-wider">{t('notFoundPage.heroLittleTitle')}</p>

        <h1 className="text-4xl md:text-5xl font-bold text-primary">{t('notFoundPage.heroTitle')}</h1>

        <p className="text-lg text-muted-foreground">{t('notFoundPage.pageNotFound')}</p>

        <Button asChild size="lg">
          <Link href="/">{t('notFoundPage.backToHome')}</Link>
        </Button>
      </div>
    </PublicLayout>
  );
}

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale || 'fr', ['common'])),
    },
  };
};
