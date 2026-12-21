import type { Notification } from '@potentiel-domain/notifications';

import { notificationAjoutéeProjector } from './notificationAjoutée.projector.js';

export const notificationAjoutéeV1Projector = async ({
  payload,
}: Notification.NotificationAjoutéeEvent) =>
  notificationAjoutéeProjector({
    type: 'NotificationAjoutée-V1',
    payload: {
      ...payload,
    },
  });
