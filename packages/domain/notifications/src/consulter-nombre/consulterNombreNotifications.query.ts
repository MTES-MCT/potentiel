import { type Message, type MessageHandler, mediator } from 'mediateur';

import { Email } from '@potentiel-domain/common';
import { type Count, Where } from '@potentiel-domain/entity';

import type { GetScopeProjetUtilisateur } from '../../../index.js';
import { NotificationEntity } from '../notification.entity.js';

export type ConsulterNombreNotificationsReadModel = {
  nombreNotifications: number;
};

export type ConsulterNombreNotificationsQuery = Message<
  'Notification.Query.ConsulterNombreNotifications',
  {
    email: string;
  },
  ConsulterNombreNotificationsReadModel
>;

export type ConsulterNombreNotificationsQueryDependencies = {
  getScopeProjetUtilisateur: GetScopeProjetUtilisateur;
  count: Count;
};

export const registerConsulterNombreNotificationsQuery = ({
  getScopeProjetUtilisateur,
  count,
}: ConsulterNombreNotificationsQueryDependencies) => {
  const handler: MessageHandler<ConsulterNombreNotificationsQuery> = async ({ email }) => {
    const scope = await getScopeProjetUtilisateur(Email.convertirEnValueType(email));

    const nombreNotifications = await count<NotificationEntity>('tâche', {
      where: {
        identifiantProjet: Where.matchAny(scope.identifiantProjets ?? []),
      },
    });

    return {
      nombreNotifications,
    };
  };
  mediator.register('Notification.Query.ConsulterNombreNotifications', handler);
};
