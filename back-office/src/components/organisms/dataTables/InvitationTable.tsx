import { AdminInvitationGetAll200InvitationsItem } from '@packages/sdk/src';
import { SnowClientDataTable, type SnowColumnConfig } from '@snowpact/snowtable';
import { useQueryClient } from '@tanstack/react-query';
import { TFunction } from 'i18next';
import { Mail, Trash2 } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { confirm } from '@/components/molecules/ConfirmDialog';
import { AdminApi } from '@/configs/api';
import { CacheKeys } from '@/configs/cacheKeys';
import { formatDateWithTime } from '@/utils/date';

const getColumnConfig = (t: TFunction): SnowColumnConfig<AdminInvitationGetAll200InvitationsItem>[] => [
  {
    key: 'email',
    label: 'Email',
    sortable: true,
    render: item => <span className="font-medium">{item.email}</span>,
  },
  {
    key: 'role',
    label: t('user.role'),
    sortable: false,
    render: item => <span>{item.role}</span>,
  },
  {
    key: 'createdAt',
    label: t('data.createdAt'),
    sortable: true,
    render: item => <span>{item.createdAt ? formatDateWithTime(String(item.createdAt)) : '-'}</span>,
  },
];

const defaultFetchData = async () => {
  const { data } = await AdminApi.adminInvitationGetAll();
  return data.invitations;
};

interface InvitationTableProps {
  fetchData?: () => Promise<AdminInvitationGetAll200InvitationsItem[]>;
}

export const InvitationTable: React.FC<InvitationTableProps> = ({ fetchData = defaultFetchData }) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  return (
    <SnowClientDataTable
      queryKey={CacheKeys.INVITATIONS()}
      fetchAllItemsEndpoint={fetchData}
      columnConfig={getColumnConfig(t)}
      actions={[
        {
          type: 'endpoint',
          icon: Mail,
          label: t('invitation.resend'),
          endpoint: item => AdminApi.adminInvitationResend(item.id),
          withConfirm: () =>
            confirm({
              title: t('invitation.resend'),
              message: t('invitation.confirmResendMessage'),
            }),
          onSuccess: () => queryClient.invalidateQueries({ queryKey: CacheKeys.INVITATIONS() }),
          className: 'snow-action-info',
        },
        {
          type: 'endpoint',
          icon: Trash2,
          label: t('invitation.delete'),
          endpoint: item => AdminApi.adminInvitationDelete(item.id),
          withConfirm: () =>
            confirm({
              title: t('invitation.delete'),
              message: t('invitation.confirmDeleteMessage'),
              destructive: true,
            }),
          onSuccess: () => queryClient.invalidateQueries({ queryKey: CacheKeys.INVITATIONS() }),
          className: 'snow-action-destructive',
        },
      ]}
      enableGlobalSearch
      enablePagination
      enableSorting
    />
  );
};
