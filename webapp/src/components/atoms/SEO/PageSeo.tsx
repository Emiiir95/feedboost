import Head from 'next/head';
import { useRouter } from 'next/router';
import { DefaultSeoProps } from './DefaultSeo';
import { MetaKeys } from './type';
import { getCanonicalUrl } from './utils';

type BaseSeoProps = {
  articleDate?: string;
  articleAuthor?: string;
  title?: string;
  canonical?: string;
  templateTitle?: string;
  description?: string;
  image?: string;
  page?: number;
  defaultMeta: DefaultSeoProps;
  contentLanguage?: string;
  ogType?: string;
};

type RobotsProps =
  | { noRobots?: undefined; withRobots?: undefined }
  | { noRobots: true; withRobots?: undefined }
  | { noRobots?: undefined; withRobots: true };

type SeoProps = BaseSeoProps & RobotsProps;

export const PageSeo = ({ defaultMeta, ...props }: SeoProps) => {
  const router = useRouter();

  const meta = {
    ...props,
    title: props.templateTitle
      ? `${props.templateTitle} | ${defaultMeta.siteName}`
      : (props.title ?? defaultMeta.title),
    description: props.description ?? defaultMeta.description,
  };

  // contentLanguage comes from data (e.g. blogpost.lang, which may be upper-cased) while Next locales are
  // lowercase — normalize so the locale prefix matches an actually-served route (a /FR twin does not exist).
  const contentLanguage = props.contentLanguage?.toLowerCase();

  // For single-language content, force the canonical to the content's language so a /en twin de-duplicates to it.
  const canonicalLocale = contentLanguage ?? router.locale;

  const canonicalUrl = getCanonicalUrl({
    baseUrl: defaultMeta.websiteUrl,
    asPath: router.asPath,
    locale: canonicalLocale,
    defaultLocale: router.defaultLocale,
    page: props.page,
  });

  // canonical and og:url must stay identical, including when an explicit canonical override is passed.
  const resolvedCanonical = props.canonical ?? canonicalUrl;

  // Single-language content advertises only its own language; multilingual pages advertise every locale.
  const hreflangLocales = contentLanguage ? [contentLanguage] : (router.locales ?? ['fr']);
  const xDefaultLocale = contentLanguage ?? router.defaultLocale;

  const emitHreflang = Boolean(defaultMeta.websiteUrl) && hreflangLocales.length > 1;

  // hreflang only makes sense with 2+ language versions; a single-language page relies on its canonical.
  const alternateLinks = emitHreflang
    ? [
        ...hreflangLocales.map(locale => (
          <link
            key={`alternate-${locale}`}
            rel="alternate"
            hrefLang={locale}
            href={getCanonicalUrl({
              baseUrl: defaultMeta.websiteUrl,
              asPath: router.asPath,
              locale,
              defaultLocale: router.defaultLocale,
              page: props.page,
            })}
          />
        )),
        <link
          key="alternate-x-default"
          rel="alternate"
          hrefLang="x-default"
          href={getCanonicalUrl({
            baseUrl: defaultMeta.websiteUrl,
            asPath: router.asPath,
            locale: xDefaultLocale,
            defaultLocale: router.defaultLocale,
            page: props.page,
          })}
        />,
      ]
    : [];

  return (
    <Head>
      <title key={MetaKeys.TITLE}>{meta.title}</title>
      <meta key={MetaKeys.DESCRIPTION} content={meta.description} name="description" />
      <meta key={MetaKeys.OG_URL} property="og:url" content={resolvedCanonical} />
      <link key={MetaKeys.CANONICAL} rel="canonical" href={resolvedCanonical} />

      {props.noRobots === true ? (
        <meta key={MetaKeys.ROBOTS} name="robots" content="noindex" />
      ) : props.withRobots === true ? (
        <meta key={MetaKeys.ROBOTS} name="robots" content="index, follow" />
      ) : null}

      {/* Open Graph */}
      {props.ogType && <meta key={MetaKeys.OG_TYPE} property="og:type" content={props.ogType} />}
      <meta key={MetaKeys.OG_DESCRIPTION} property="og:description" content={meta.description} />
      <meta key={MetaKeys.OG_TITLE} property="og:title" content={meta.title} />
      <meta key={MetaKeys.OG_IMAGE} property="og:image" content={meta.image || defaultMeta.shareImage} />

      {/* Twitter */}
      <meta key={MetaKeys.TWITTER_TITLE} name="twitter:title" content={meta.title} />
      <meta key={MetaKeys.TWITTER_DESCRIPTION} name="twitter:description" content={meta.description} />
      <meta key={MetaKeys.TWITTER_IMAGE} name="twitter:image" content={meta.image || defaultMeta.shareImage} />

      {/* Article */}
      {meta.articleDate && (
        <>
          <meta key={MetaKeys.ARTICLE_PUBLISHED_TIME} property="article:published_time" content={meta.articleDate} />
          <meta
            key={MetaKeys.OG_PUBLISH_DATE}
            name="publish_date"
            property="og:publish_date"
            content={meta.articleDate}
          />
          {meta.articleAuthor && (
            <meta key={MetaKeys.ARTICLE_AUTHOR} name="author" property="article:author" content={meta.articleAuthor} />
          )}
        </>
      )}
      {alternateLinks}
    </Head>
  );
};
