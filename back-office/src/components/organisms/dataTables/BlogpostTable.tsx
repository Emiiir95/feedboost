import { PublicBlogpostGetAll200BlogpostsItem } from '@packages/sdk/src';
import { SnowClientDataTable, type SnowColumnConfig } from '@snowpact/snowtable';
import { useQueryClient } from '@tanstack/react-query';
import { TFunction } from 'i18next';
import { Edit, Podcast, Trash2 } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { StatusBlogpost } from '../business/StatusBlogpost';
import { BlogpostStatusForm } from '../forms/BlogpostStatusForm';

import { CountryCodeToEmoji } from '@/components/atoms/CountryCodeToEmoji';
import { closeDialog, confirm } from '@/components/molecules/ConfirmDialog';
import { Badge } from '@/components/shadcn/badge';
import { AdminApi, PublicApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';
import { WebsitePage } from '@/configs/constants';
import { formatDateWithTime } from '@/utils/date';

const getColumnConfig = (t: TFunction): SnowColumnConfig<PublicBlogpostGetAll200BlogpostsItem>[] => [
  {
    key: 'imageUrl',
    label: 'Image',
    sortable: false,
    render: item => {
      return (
        <>
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              width={100}
              height={100}
              draggable={false}
              className="w-full rounded-lg h-32 object-cover"
            />
          ) : (
            '--'
          )}
        </>
      );
    },
  },
  {
    key: 'title',
    sortable: true,
    searchableValue: item => item.title ?? '',
    render: item => {
      return <span className="font-semibold">{item.title}</span>;
    },
  },
  {
    key: 'lang',
    sortable: true,
    render: item => {
      return <>{CountryCodeToEmoji(item.lang)}</>;
    },
  },
  {
    key: 'tags',
    label: t('data.category'),
    sortable: true,
    render: item => (
      <div className="flex flex-wrap gap-1">
        {(item.tags ?? []).map((tag: string) => (
          <Badge key={tag} variant="outline" className="text-xs">
            {tag}
          </Badge>
        ))}
      </div>
    ),
    searchableValue: item => (item.tags ?? []).join(' '),
    meta: {
      defaultHidden: true,
    },
  },
  {
    key: 'updatedAt',
    sortable: true,
    render: item => {
      return <div className="mx-auto flex justify-center">{formatDateWithTime(item.updatedAt)}</div>;
    },
  },
  {
    key: '_extra_url',
    sortable: true,
    label: t('data.url'),
    render: item => {
      const url = WebsitePage.actuality(item.slug);
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-500">
          {url}
        </a>
      );
    },
    searchableValue: item => item.slug,
    meta: {
      defaultHidden: true,
    },
  },
  {
    key: 'status',
    label: t('common.statut'),
    render: item => {
      return <StatusBlogpost status={item.status} />;
    },
  },
];

const getAllBlogpostsEndpoint = async () => {
  const { data } = await PublicApi.publicBlogpostGetAll();
  return data.blogposts;
};

interface BlogpostTableProps {
  activeRowId?: string | number;
  onEditClick: (item: PublicBlogpostGetAll200BlogpostsItem) => void;
}

export const BlogpostTable: React.FC<BlogpostTableProps> = ({ onEditClick, activeRowId }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const handleChangeStatus = async (item: PublicBlogpostGetAll200BlogpostsItem) => {
    await confirm({
      title: t('blogpost.changeStatus'),
      subtitle: t('blogpost.changeStatusSubtitle'),
      content: (
        <BlogpostStatusForm
          updateId={item.id}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() });
            queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOST(item.id) });
            closeDialog();
          }}
        />
      ),
      withoutButtons: true,
    });
  };

  return (
    <SnowClientDataTable
      queryKey={CacheKeys.BLOGPOSTS()}
      fetchAllItemsEndpoint={() => getAllBlogpostsEndpoint()}
      columnConfig={getColumnConfig(t)}
      activeRowId={activeRowId}
      actions={[
        {
          type: 'click',
          icon: Edit,
          label: t('common.edit'),
          onClick: item => onEditClick(item),
        },
        {
          type: 'click',
          label: t('blogpost.changeStatus'),
          icon: Podcast,
          onClick: handleChangeStatus,
          className: 'snow-action-warning',
        },
        {
          type: 'endpoint',
          icon: Trash2,
          label: t('common.delete'),
          endpoint: item => AdminApi.adminBlogpostDelete(item.id),
          withConfirm: () =>
            confirm({
              title: t('blogpost.yesDelete'),
              message: t('blogpost.confirmationDelete'),
              destructive: true,
            }),
          onSuccess: () => queryClient.invalidateQueries({ queryKey: CacheKeys.BLOGPOSTS() }),
          className: 'snow-action-destructive',
        },
      ]}
      defaultSortBy="updatedAt"
      defaultSortOrder="desc"
      enableGlobalSearch
      enablePagination
      enableSorting
      enableColumnConfiguration
    />
  );
};
