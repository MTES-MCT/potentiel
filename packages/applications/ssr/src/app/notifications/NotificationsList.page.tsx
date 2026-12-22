import type { FC } from 'react';

import type { PlainType } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import {
  ListPageTemplate,
  type ListPageTemplateProps,
} from '@/components/templates/ListPage.template';
import { mapToPagination } from '@/utils/pagination';
import type { SearchProps } from '../../components/molecules/Search';
import { MarquerPlusieursNotificationsLuesForm } from './MarquerPlusieursNotificationsLues.form';
import { NotificationListItem } from './NotificationListItem';

export type NotificationsListPageProps = {
  list: PlainType<Notification.ListerNotificationsReadModel>;
  filters: ListPageTemplateProps<typeof NotificationListItem>['filters'];
  search?: SearchProps | undefined;
};

export const NotificationsListPage: FC<NotificationsListPageProps> = ({
  list: { items: notifications, range, total },
  filters,
  search,
}) => {
  const { currentPage, itemsPerPage } = mapToPagination(range);
  const notificationsNonLues = notifications.filter(({ estLue }) => !estLue);
  return (
    <ListPageTemplate
      heading="Notifications"
      actions={
        notificationsNonLues.length
          ? [
              {
                type: 'form',
                form: (
                  <MarquerPlusieursNotificationsLuesForm notifications={notificationsNonLues} />
                ),
                key: 'marquer-notifications-lues',
              },
            ]
          : []
      }
      items={notifications.map((notification) => ({
        ...notification,
        key:
          IdentifiantProjet.bind(notification.identifiantProjet).formatter() +
          notification.date.date,
        itemClassName: notification.estLue
          ? '!border-b-dsfr-background-contrast-grey-default'
          : undefined,
      }))}
      currentPage={currentPage}
      totalItems={total}
      itemsPerPage={itemsPerPage}
      ItemComponent={NotificationListItem}
      filters={filters}
      search={search}
    />
  );
};
