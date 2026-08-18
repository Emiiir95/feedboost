import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { PublicLayout } from '@/components/templates/PublicLayout';
import { PageSeo } from '@/components/atoms/SEO/PageSeo';
import { useDefaultSeoValues } from '@/configs/siteSettings';
import { Button } from '@/components/shadcn/button';
import { Typography } from '@/components/atoms/Typography';
import { useEditorial, prefetchEditorial, getEditorialKey } from '@/api/hooks/useEditorialApi';
import { prefetchQueries } from '@/utils/ssr';

const PAGE_NAME = 'home';

export default function HomePage() {
  const { t } = useTranslation();
  const { locale } = useRouter();
  const defaultSeoValues = useDefaultSeoValues();

  const { data: editorial } = useEditorial({ page: PAGE_NAME, lang: locale || 'fr' });

  const title = getEditorialKey(editorial, 'title') || t('homePage.title');
  const description = getEditorialKey(editorial, 'description') || t('homePage.description');

  return (
    <PublicLayout>
      <PageSeo defaultMeta={defaultSeoValues} />

      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8">
        <Typography variant="h1" className="text-primary">{title}</Typography>

        {description && (
          <Typography variant="body" className="text-muted-foreground max-w-2xl" html>
            {description}
          </Typography>
        )}

        <div className="flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg">
            <Link href="/blog">{t('navbar.blog')}</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/contact">{t('navbar.contactUs')}</Link>
          </Button>
        </div>
      </div>
    </PublicLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async context => {
  const locale = context.locale || 'fr';

  const dehydratedState = await prefetchQueries(
    context,
    async client => {
      await prefetchEditorial(client, { page: PAGE_NAME, lang: locale });
    },
    {}
  );

  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'])),
      dehydratedState,
    },
  };
};
