import { NotificationApplication } from '@potentiel-domain/notifications-application';
import { upsertProjection } from '@potentiel-infrastructure/pg-projection-write';

export const notificationApplicationAjoutéeProjector = async ({
  payload: { identifiantUtilisateur, typeNotification, identifiantProjet, domaine, date },
}: NotificationApplication.NotificationApplicationAjoutéeEvent) => {
  const cléNotification = NotificationApplication.formatterCléNotification({
    typeNotification,
    identifiantProjet,
    domaine,
    date,
  });

  await upsertProjection<NotificationApplication.NotificationApplicationEntity>(
    `notification-application|${identifiantUtilisateur}#${cléNotification}`,
    {
      identifiantUtilisateur,
      typeNotification,
      identifiantProjet,
      domaine,
      date,
    },
  );
};
