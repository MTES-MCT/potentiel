import type { Notification } from '@potentiel-domain/notifications';
import { removeProjection } from '@potentiel-infrastructure/pg-projection-write';

export const notificationSuppriméeProjector = async ({
  payload: { identifiantUtilisateur, identifiantProjet, date },
}: Notification.NotificationSuppriméeEvent) => {
  await removeProjection<Notification.NotificationEntity>(
    `notification|${identifiantUtilisateur}#${identifiantProjet}#${date}`,
  );
};
