import { NotificationApplication } from '@potentiel-domain/notifications-application';
import { removeProjection } from '@potentiel-infrastructure/pg-projection-write';

export const notificationApplicationSuppriméeProjector = async ({
  payload: { identifiantUtilisateur, ...payload },
}: NotificationApplication.NotificationApplicationSuppriméeEvent) => {
  const cléNotification = NotificationApplication.formatterCléNotification(payload);

  await removeProjection<NotificationApplication.NotificationApplicationEntity>(
    `notification-application|${identifiantUtilisateur}#${cléNotification}`,
  );
};
