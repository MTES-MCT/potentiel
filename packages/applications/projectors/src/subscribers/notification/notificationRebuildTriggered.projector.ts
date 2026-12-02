import { Where } from '@potentiel-domain/entity';
import type { Notification } from '@potentiel-domain/notifications';
import type { RebuildTriggered } from '@potentiel-infrastructure/pg-event-sourcing';
import { removeProjectionWhere } from '@potentiel-infrastructure/pg-projection-write';

export const notificationRebuildTriggeredProjector = async ({
  payload: { id },
}: RebuildTriggered) => {
  await removeProjectionWhere<Notification.NotificationEntity>('notification', {
    identifiantUtilisateur: Where.equal(id),
  });
};
