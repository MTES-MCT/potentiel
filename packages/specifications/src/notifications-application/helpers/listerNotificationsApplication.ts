import { mediator } from 'mediateur';

import type { Email } from '@potentiel-domain/common';
import type { NotificationApplication } from '@potentiel-domain/notifications-application';

export const listerNotificationsApplication = async (identifiantUtilisateur: Email.RawType) => {
  const { items } =
    await mediator.send<NotificationApplication.ListerNotificationsApplicationQuery>({
      type: 'NotificationApplication.Query.ListerNotificationsApplication',
      data: { identifiantUtilisateur },
    });

  return items;
};
