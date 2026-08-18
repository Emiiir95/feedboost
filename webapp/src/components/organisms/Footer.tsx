import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { siteConfig } from '@/configs/siteConfig';
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher';

export const Footer = () => {
  const { t } = useTranslation();

  const links = [
    { href: '/blog', label: t('navbar.blog') },
    { href: '/contact', label: t('navbar.contactUs') },
  ];

  return (
    <footer className="bg-sand-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Logo & Address */}
          <div>
            <p className="mt-3 text-sm text-muted-foreground">{siteConfig.address}</p>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold mb-4">Navigation</h3>
            <ul className="space-y-2">
              {links.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Language */}
          <div className="flex flex-col items-start md:items-end gap-4">
            <p className="text-sm text-muted-foreground">{siteConfig.email}</p>
            <LanguageSwitcher />
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-sm text-center text-muted-foreground">
            &copy; {new Date().getFullYear()} Webapp Starter. {t('footer.allRights')}.{' '}
            <Link href="https://snowpact.com/" target="_blank" className="hover:underline">
              {t('footer.snowpact')}
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};
