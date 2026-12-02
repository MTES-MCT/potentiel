import type { Notification } from '@potentiel-domain/notifications';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

export const notificationAjoutéeProjector = async ({
  payload: { identifiantUtilisateur, typeNotification, identifiantProjet, domaine, date },
}: Notification.NotificationAjoutéeEvent) => {
  await upsertProjection<Notification.NotificationEntity>(
    `notification|${identifiantUtilisateur}#${identifiantProjet}#${date}`,
    {
      identifiantUtilisateur,
      typeNotification,
      identifiantProjet,
      domaine,
      date,
    },
  );
};
