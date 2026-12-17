import type { Notification } from '@potentiel-domain/notifications';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';

export const notificationMarquéeLueProjector = async ({
  payload: { identifiantUtilisateur, identifiantProjet, date },
}: Notification.NotificationMarquéeLueEvent) => {
  await updateOneProjection<Notification.NotificationEntity>(
    `notification|${identifiantUtilisateur}#${identifiantProjet}#${date}`,
    {
      estLue: true,
    },
  );
};
