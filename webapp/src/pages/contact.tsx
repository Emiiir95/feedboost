import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import { PublicLayout } from '@/components/templates/PublicLayout';
import { ContactForm } from '@/components/organisms/ContactForm';
import { Typography } from '@/components/atoms/Typography';
import { SEO } from '@/components/atoms/SEO';
import { siteConfig } from '@/configs/siteConfig';
import { useDefaultSeoValues } from '@/configs/siteSettings';
import { useEditorial, prefetchEditorial, getEditorialKey } from '@/api/hooks/useEditorialApi';
import { prefetchQueries } from '@/utils/ssr';
import { Mail, MapPin, Phone } from 'lucide-react';

const PAGE_NAME = 'contact';

export default function ContactPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { locale } = router;
  const defaultSeoValues = useDefaultSeoValues();

  const { data: editorial } = useEditorial({ page: PAGE_NAME, lang: locale || 'fr' });

  const title = getEditorialKey(editorial, 'title') || t('contactPage.title');
  const description = getEditorialKey(editorial, 'description');

  return (
    <PublicLayout>
      <SEO.Page
        templateTitle={t('seo.contact.templateTitle')}
        description={t('seo.contact.description')}
        defaultMeta={defaultSeoValues}
      />
      <SEO.BreadcrumbJsonLd
        items={[
          { name: t('breadcrumb.home'), path: '/' },
          { name: t('seo.contact.templateTitle'), path: router.asPath },
        ]}
      />

      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <Typography variant="small" className="uppercase tracking-wider">
            {t('contactPage.littleTitle')}
          </Typography>
          <Typography variant="h1" className="text-primary mt-2">
            {title}
          </Typography>
          {description && (
            <Typography variant="body" className="text-muted-foreground mt-4 max-w-2xl mx-auto" html>
              {description}
            </Typography>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <MapPin className="h-6 w-6 text-primary" />
            </div>
            <div>
              <Typography variant="h4">{t('contact.address')}</Typography>
              <Typography variant="small">{siteConfig.address}</Typography>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <div>
              <Typography variant="h4">{t('contact.email')}</Typography>
              <a href={`mailto:${siteConfig.email}`} className="text-sm text-muted-foreground hover:text-primary">
                {siteConfig.email}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Phone className="h-6 w-6 text-primary" />
            </div>
            <div>
              <Typography variant="h4">{t('contact.phone')}</Typography>
              <a href={`tel:${siteConfig.phone}`} className="text-sm text-muted-foreground hover:text-primary">
                {siteConfig.phone}
              </a>
            </div>
          </div>
        </div>

        <ContactForm />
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
