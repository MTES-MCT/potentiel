import { type Message, type MessageHandler, mediator } from 'mediateur';

import { type Count, Where } from '@potentiel-domain/entity';

import type { NotificationEntity } from '../notification.entity.js';

export type ConsulterNombreNotificationsReadModel = number;

export type ConsulterNombreNotificationsQuery = Message<
  'Notification.Query.ConsulterNombreNotifications',
  {
    identifiantUtilisateur: string;
  },
  ConsulterNombreNotificationsReadModel
>;

export type ConsulterNombreNotificationsQueryDependencies = {
  count: Count;
};

export const registerConsulterNombreNotificationsQuery = ({
  count,
}: ConsulterNombreNotificationsQueryDependencies) => {
  const handler: MessageHandler<ConsulterNombreNotificationsQuery> = async ({
    identifiantUtilisateur,
  }) => {
    const nombreNotifications = await count<NotificationEntity>('notification', {
      where: {
        identifiantUtilisateur: Where.equal(identifiantUtilisateur),
      },
    });

    return nombreNotifications;
  };

  mediator.register('Notification.Query.ConsulterNombreNotifications', handler);
};
