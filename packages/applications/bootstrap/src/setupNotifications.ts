import { Notification } from '@potentiel-domain/notifications';
import { loadAggregate } from '@potentiel-infrastructure/pg-event-sourcing';
import { countProjection, listProjection } from '@potentiel-infrastructure/pg-projection-read';

export const setupNotifications = () => {
  Notification.registerNotificationUseCases({ loadAggregate });
  Notification.registerNotificationQueries({
    list: listProjection,
    count: countProjection,
  });
};
