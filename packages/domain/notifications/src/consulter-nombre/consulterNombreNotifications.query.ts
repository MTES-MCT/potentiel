import { type Message, type MessageHandler, mediator } from 'mediateur';

import { type Count, Where } from '@potentiel-domain/entity';

import type { NotificationEntity } from '../notification.entity.js';

export type ConsulterNombreNotificationsReadModel = number;

export type ConsulterNombreNotificationsQuery = Message<
  'Notification.Query.ConsulterNombreNotifications',
  {
    identifiantUtilisateur: string;
    estLue?: boolean;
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
    estLue,
  }) => {
    const nombreNotifications = await count<NotificationEntity>('notification', {
      where: {
        identifiantUtilisateur: Where.equal(identifiantUtilisateur),
        estLue:
          estLue === true ? Where.equal(true) : estLue === false ? Where.equalNull() : undefined,
      },
    });

    return nombreNotifications;
  };

  mediator.register('Notification.Query.ConsulterNombreNotifications', handler);
};
