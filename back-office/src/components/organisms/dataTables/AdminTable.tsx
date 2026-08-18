import { AdminUserGetAll200UsersItem } from '@packages/sdk/src';
import {
  SnowServerDataTable,
  type SnowColumnConfig,
  type ServerFetchParams,
  type ServerPaginatedResponse,
} from '@snowpact/snowtable';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit, UserMinus } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { confirm } from '@/components/molecules/ConfirmDialog';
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
  // hidden uses if you want
  // {
  //   key: 'permissions',
  //   label: t('user.permissions'),
  //   sortable: false,
  //   render: item => (
  //     <div className="flex flex-wrap gap-1">
  //       {item.permissions?.length ? (
  //         item.permissions.map(permission => (
  //           <Badge key={permission} variant="outline">
  //             {permission}
  //           </Badge>
  //         ))
  //       ) : (
  //         <span className="text-muted-foreground">-</span>
  //       )}
  //     </div>
  //   ),
  // },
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

const fetchAdminUsers = async (
  params: ServerFetchParams
): Promise<ServerPaginatedResponse<AdminUserGetAll200UsersItem>> => {
  const response = await AdminApi.adminUserGetAll({
    limit: params.limit,
    offset: params.offset,
    search: params.search,
    sortBy: params.sortBy as 'updatedAt' | 'createdAt' | 'email' | 'lastName' | 'firstName' | undefined,
    sortOrder: params.sortOrder,
    role: 'ADMIN,EDITOR',
  });

  return {
    items: response.data.users,
    totalItemCount: response.data.totalCount,
  };
};

interface AdminTableProps {
  activeRowId?: string | number;
  onEditClick: (item: AdminUserGetAll200UsersItem) => void;
}

export const AdminTable: React.FC<AdminTableProps> = ({ onEditClick, activeRowId }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const removeAdminMutation = useMutation({
    mutationFn: async (userId: string) => {
      await AdminApi.adminUserRemoveAdmin(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CacheKeys.USERS() });
    },
  });

  const handleRemoveAdmin = async (item: AdminUserGetAll200UsersItem) => {
    const confirmed = await confirm({
      title: t('admin.removeAdmin'),
      message: t('admin.confirmRemoveAdminMessage'),
      destructive: true,
    });
    if (confirmed) {
      removeAdminMutation.mutate(item.id);
    }
  };

  return (
    <SnowServerDataTable
      queryKey={[...CacheKeys.USERS(), 'ADMIN', 'EDITOR']}
      fetchServerEndpoint={fetchAdminUsers}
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
        {
          type: 'click' as const,
          icon: UserMinus,
          label: t('admin.removeAdmin'),
          onClick: handleRemoveAdmin,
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
