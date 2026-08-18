/* eslint-disable @typescript-eslint/no-explicit-any */
import { SnowClientDataTable, type SnowColumnConfig } from '@snowpact/snowtable';
import { TFunction } from 'i18next';
import { Edit } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { CountryCodeToEmoji } from '@/components/atoms/CountryCodeToEmoji';
import { pagesTranslatedName } from '@/utils/pagesTranslatedName';

export interface PageEditor {
  page: string;
  lang: string;
  url: string | null;
}

// Extended type with id for SnowClientDataTable - uses index signature for compatibility
interface PageEditorWithId extends PageEditor {
  id: string;
  [key: string]: unknown;
}

const getColumnConfig = (t: TFunction): SnowColumnConfig<PageEditorWithId>[] => [
  {
    key: 'page',
    label: t('data.page'),
    render: item => <span className="font-semibold uppercase">{pagesTranslatedName(item.page)}</span>,
  },
  {
    key: 'lang',
    label: t('data.lang'),
    render: item => <>{CountryCodeToEmoji(item.lang)}</>,
  },
  {
    key: 'url',
    label: t('data.url'),
    render: item => (
      <a href={item.url ?? ''} target="_blank" rel="noopener noreferrer" className="text-blue-500">
        {item.url}
      </a>
    ),
  },
];

interface PageEditorTableProps {
  onEditClick: (item: PageEditor) => void;
  data: PageEditor[];
}

export const PageEditorTable: React.FC<PageEditorTableProps> = ({ onEditClick, data }) => {
  const { t } = useTranslation();

  // Add unique id to each item for SnowClientDataTable
  const dataWithIds: PageEditorWithId[] = data.map(item => ({
    ...item,
    id: `${item.page}-${item.lang}`,
  }));

  return (
    <SnowClientDataTable
      queryKey={['page-editors']}
      fetchAllItemsEndpoint={() => Promise.resolve(dataWithIds)}
      columnConfig={getColumnConfig(t) as any}
      actions={[
        {
          type: 'click',
          icon: Edit,
          label: t('common.edit'),
          onClick: (item: any) => onEditClick(item as PageEditor),
        },
      ]}
      enablePagination
    />
  );
};
