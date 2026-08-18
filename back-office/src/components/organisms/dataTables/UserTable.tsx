import { AdminUserGetAll200UsersItem } from '@packages/sdk/src';
import {
  SnowServerDataTable,
  type SnowColumnConfig,
  type ServerFetchParams,
  type ServerPaginatedResponse,
} from '@snowpact/snowtable';
import { Edit } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/components/shadcn/badge';
import { AdminApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';
import { formatDateWithTime } from '@/utils/date';

const getColumnConfig = (t: (key: string) => string): SnowColumnConfig<AdminUserGetAll200UsersItem>[] => [
  {
    key: 'lastName',
    label: t('user.name'),
    sortable: true,
    render: item => (
      <span>
        {item.firstName} {item.lastName}
      </span>
    ),
  },
  {
    key: 'email',
    label: 'Email',
    sortable: true,
    render: item => <span>{item.email}</span>,
  },
  {
    key: 'phoneNumber',
    label: t('data.phone'),
    sortable: false,
    render: item => <span>{item.phoneNumber ?? '-'}</span>,
  },
  {
    key: 'role',
    label: t('user.role'),
    sortable: false,
    render: item => {
      const variant = item.role === 'ADMIN' ? 'default' : item.role === 'EDITOR' ? 'outline' : 'secondary';
      return <Badge variant={variant}>{item.role}</Badge>;
    },
  },
  {
    key: 'createdAt',
    label: t('user.createdAt'),
    sortable: true,
    render: item => <span>{formatDateWithTime(item.createdAt)}</span>,
  },
  {
    key: 'lastLoginAt',
    label: t('user.lastLoginAt'),
    sortable: false,
    render: item => <span>{item.lastLoginAt ? formatDateWithTime(item.lastLoginAt) : '-'}</span>,
  },
];

const fetchUsers = async (params: ServerFetchParams): Promise<ServerPaginatedResponse<AdminUserGetAll200UsersItem>> => {
  const response = await AdminApi.adminUserGetAll({
    limit: params.limit,
    offset: params.offset,
    search: params.search,
    sortBy: params.sortBy as 'updatedAt' | 'createdAt' | 'email' | 'lastName' | 'firstName' | undefined,
    sortOrder: params.sortOrder,
  });

  return {
    items: response.data.users,
    totalItemCount: response.data.totalCount,
  };
};

interface UserTableProps {
  activeRowId?: string | number;
  onEditClick: (item: AdminUserGetAll200UsersItem) => void;
}

export const UserTable: React.FC<UserTableProps> = ({ onEditClick, activeRowId }) => {
  const { t } = useTranslation();

  return (
    <SnowServerDataTable
      queryKey={CacheKeys.USERS()}
      fetchServerEndpoint={fetchUsers}
      columnConfig={getColumnConfig(t)}
      activeRowId={activeRowId}
      actions={[
        {
          type: 'click' as const,
          icon: Edit,
          label: t('user.edit'),
          onClick: (item: AdminUserGetAll200UsersItem) => onEditClick(item),
          className: 'snow-action-info',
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
