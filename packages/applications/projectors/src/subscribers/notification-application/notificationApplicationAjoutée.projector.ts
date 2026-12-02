import type { NotificationApplication } from '@potentiel-domain/notifications-application';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

export const notificationApplicationAjoutéeProjector = async ({
  payload: { identifiantUtilisateur, typeNotification, identifiantProjet, domaine, date },
}: NotificationApplication.NotificationApplicationAjoutéeEvent) => {
  await upsertProjection<NotificationApplication.NotificationApplicationEntity>(
    `notification-application|${identifiantUtilisateur}#${identifiantProjet}#${date}`,
    {
      identifiantUtilisateur,
      typeNotification,
      identifiantProjet,
      domaine,
      date,
    },
  );
};
