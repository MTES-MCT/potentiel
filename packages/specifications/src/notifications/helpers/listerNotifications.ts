import { mediator } from 'mediateur';

import type { Email } from '@potentiel-domain/common';
import type { Notification } from '@potentiel-domain/notifications';

export const listerNotifications = async (identifiantUtilisateur: Email.RawType) => {
  const { items } = await mediator.send<Notification.ListerNotificationsQuery>({
    type: 'Notification.Query.ListerNotifications',
    data: { identifiantUtilisateur },
  });

  return items;
};
