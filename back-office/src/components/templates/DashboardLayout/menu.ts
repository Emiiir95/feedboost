import { TFunction } from 'i18next';
import { FileText, Image, Newspaper, Settings, ShieldCheck, Users } from 'lucide-react';

import { GroupedNavItem } from '@/components/organisms/scaffolding/AppSidebar';
import { UserRole } from '@/configs/constants';

const getFullMenu = (t: TFunction): GroupedNavItem[] => [
  {
    title: t('app.menu.manageUser'),
    items: [
      { title: t('app.menu.admin'), to: '/admin', icon: ShieldCheck, roles: [UserRole.ADMIN] },
      { title: t('app.menu.user'), to: '/user', icon: Users, roles: [UserRole.ADMIN] },
    ],
  },
  {
    title: t('app.menu.content'),
    items: [
      { title: t('app.menu.pageEditor'), to: '/page-editor', icon: FileText },
      { title: t('app.menu.blogpost'), to: '/blogpost', icon: Newspaper },
      { title: t('app.menu.mediaLibrary'), to: '/media-library', icon: Image },
    ],
  },
  {
    title: t('app.menu.settings'),
    items: [{ title: t('app.menu.websiteSettings'), to: '/website-settings', icon: Settings, roles: [UserRole.ADMIN] }],
  },
];

export const filterMenuByRole = (menu: GroupedNavItem[], userRole?: string): GroupedNavItem[] => {
  return menu
    .map(group => ({
      ...group,
      items: group.items.filter(item => !item.roles || (userRole && item.roles.includes(userRole))),
    }))
    .filter(group => group.items.length > 0);
};

export const getMenu = (t: TFunction, userRole?: string): GroupedNavItem[] => {
  return filterMenuByRole(getFullMenu(t), userRole);
};
