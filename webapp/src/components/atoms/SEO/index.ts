import { ArticleJsonLd } from './ArticleJsonLd';
import { BreadcrumbJsonLd } from './BreadcrumbJsonLd';
import { DefaultSeo } from './DefaultSeo';
import { OrganizationJsonLd } from './OrganizationJsonLd';
import { PageSeo } from './PageSeo';

export const SEO = Object.assign(
  {},
  {
    Default: DefaultSeo,
    Page: PageSeo,
    OrganizationJsonLd: OrganizationJsonLd,
    BreadcrumbJsonLd: BreadcrumbJsonLd,
    ArticleJsonLd: ArticleJsonLd,
  },
);
