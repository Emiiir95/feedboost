import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import { PublicLayout } from '@/components/templates/PublicLayout';
import { BlogCard } from '@/components/molecules/BlogCard';
import { Pagination } from '@/components/molecules/Pagination';
import { Skeleton } from '@/components/shadcn/skeleton';
import { SEO } from '@/components/atoms/SEO';
import { useDefaultSeoValues } from '@/configs/siteSettings';
import { usePaginatedBlogposts, prefetchPaginatedBlogposts } from '@/api/hooks/useBlogpostApi';
import { prefetchQueries } from '@/utils/ssr';

const PER_PAGE = 9;

// Blog pagination lives in the URL (?page=N) so every page is server-rendered and crawlable.
const parsePage = (value: string | string[] | undefined): number => {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(page) && page > 1 ? page : 1;
};

export default function BlogPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const defaultSeoValues = useDefaultSeoValues();

  const page = parsePage(router.query.page);
  const lang = router.locale ?? 'fr';

  const { data, isLoading } = usePaginatedBlogposts({
    limit: PER_PAGE,
    offset: (page - 1) * PER_PAGE,
    lang,
  });

  const totalPages = Math.max(1, Math.ceil((data?.totalCount ?? 0) / PER_PAGE));

  const goToPage = (nextPage: number) => {
    router.push({ pathname: router.pathname, query: nextPage > 1 ? { page: nextPage } : {} }, undefined, {
      scroll: false,
    });
  };

  const blogposts = data?.blogposts ?? [];

  return (
    <PublicLayout>
      <SEO.Page
        templateTitle={t('seo.actuality.templateTitle')}
        description={t('seo.actuality.description')}
        defaultMeta={defaultSeoValues}
        page={page}
      />

      <div className="space-y-8">
        <div className="text-center">
          <p className="text-sm text-muted-foreground uppercase tracking-wider">{t('actualityPage.littleTitle')}</p>
          <h1 className="text-4xl font-bold text-primary mt-2">{t('actualityPage.title')}</h1>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-video w-full rounded-lg" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : blogposts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogposts.map(blogpost => (
                <BlogCard key={blogpost.id} blogpost={blogpost} />
              ))}
            </div>

            <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
          </>
        ) : (
          <p className="text-center text-muted-foreground py-12">{t('actualityPage.noActuality')}</p>
        )}
      </div>
    </PublicLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async context => {
  const locale = context.locale || 'fr';
  const page = parsePage(context.query.page);

  let blogpostCount = 0;
  const dehydratedState = await prefetchQueries(
    context,
    async client => {
      const data = await prefetchPaginatedBlogposts(client, {
        limit: PER_PAGE,
        offset: (page - 1) * PER_PAGE,
        lang: locale,
      });
      blogpostCount = data.blogposts.length;
    },
    {}
  );

  // A page past the last one returns an empty list → 404 so Google doesn't index thin/empty pages.
  if (page > 1 && blogpostCount === 0) {
    return { notFound: true };
  }

  return {
    props: {
      ...(await serverSideTranslations(locale, ['common'])),
      dehydratedState,
    },
  };
};
