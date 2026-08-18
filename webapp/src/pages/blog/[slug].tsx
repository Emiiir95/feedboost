import type { GetServerSideProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import parse from 'html-react-parser';
import { ArrowLeft } from 'lucide-react';
import { PublicLayout } from '@/components/templates/PublicLayout';
import { Button } from '@/components/shadcn/button';
import { Skeleton } from '@/components/shadcn/skeleton';
import { SEO } from '@/components/atoms/SEO';
import { useDefaultSeoValues } from '@/configs/siteSettings';
import { useBlogpostGetOne, prefetchBlogpostGetOne } from '@/api/hooks/useBlogpostApi';
import { prefetchQueries } from '@/utils/ssr';

export default function BlogDetailPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const slug = router.query.slug as string;
  const defaultSeoValues = useDefaultSeoValues();

  const { data: blogpost, isLoading } = useBlogpostGetOne(slug);

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="aspect-video w-full rounded-lg" />
          <Skeleton className="h-10 w-3/4" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!blogpost) {
    return (
      <PublicLayout>
        <SEO.Page templateTitle={slug} description="" defaultMeta={defaultSeoValues} noRobots />
        <div className="text-center py-12">
          <p className="text-muted-foreground">{t('common.noResult')}</p>
          <Button asChild className="mt-4">
            <Link href="/blog">{t('common.goBack')}</Link>
          </Button>
        </div>
      </PublicLayout>
    );
  }

  const imageUrl = blogpost.imageUrl || '/images/no-image.webp';

  return (
    <PublicLayout>
      <SEO.Page
        templateTitle={blogpost.title}
        description={blogpost.extract}
        image={blogpost.imageUrl ?? undefined}
        defaultMeta={defaultSeoValues}
        contentLanguage={blogpost.lang}
        ogType="article"
        articleDate={blogpost.createdAt}
        articleAuthor={defaultSeoValues.siteName}
      />
      <SEO.ArticleJsonLd article={blogpost} />
      <SEO.BreadcrumbJsonLd
        items={[
          { name: t('breadcrumb.home'), path: '/' },
          { name: t('breadcrumb.blog'), path: '/blog' },
          { name: blogpost.title, path: router.asPath },
        ]}
      />

      <article className="max-w-4xl mx-auto">
        <Button asChild variant="ghost" className="mb-6">
          <Link href="/blog">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('common.goBack')}
          </Link>
        </Button>

        <div className="aspect-video relative rounded-lg overflow-hidden mb-8">
          <Image src={imageUrl} alt={blogpost.title} fill className="object-cover" unoptimized priority />
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-4">{blogpost.title}</h1>

        {blogpost.tags && blogpost.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            {blogpost.tags.map(tag => (
              <span key={tag} className="text-sm bg-muted px-3 py-1 rounded-full text-muted-foreground">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="prose prose-lg max-w-none">{parse(blogpost.content || '')}</div>
      </article>
    </PublicLayout>
  );
}

export const getServerSideProps: GetServerSideProps = async context => {
  const slug = context.params?.slug as string;

  if (!slug) {
    return { notFound: true };
  }

  const dehydratedState = await prefetchQueries(
    context,
    async client => {
      await prefetchBlogpostGetOne(client, { slug });
    },
    {}
  );

  // prefetchQuery swallows errors, so a missing slug is detected by the absence of its query in the dehydrated
  // state → real 404 instead of a soft-404 at HTTP 200. The queryKey must match prefetchBlogpostGetOne exactly.
  const hasBlogpost = dehydratedState?.queries.some(
    query => query.queryKey[0] === 'blogpost' && query.queryKey[1] === slug && query.state.data
  );

  if (!hasBlogpost) {
    return { notFound: true };
  }

  return {
    props: {
      ...(await serverSideTranslations(context.locale || 'fr', ['common'])),
      dehydratedState,
    },
  };
};
