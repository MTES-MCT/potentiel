import type { NotificationApplication } from '@potentiel-domain/notifications-application';
import { removeProjection } from '@potentiel-infrastructure/pg-projection-write';

export const notificationApplicationSuppriméeProjector = async ({
  payload: { identifiantUtilisateur, identifiantProjet, domaine, dateChangement },
}: NotificationApplication.NotificationApplicationSuppriméeEvent) => {
  await removeProjection<NotificationApplication.NotificationApplicationEntity>(
    `notification-application|${identifiantUtilisateur}#${identifiantProjet}#${domaine}#${dateChangement}`,
  );
};
