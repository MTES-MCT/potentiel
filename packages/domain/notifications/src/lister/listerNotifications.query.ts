import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { type List, type RangeOptions, Where } from '@potentiel-domain/entity';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import type { NotificationEntity } from '../notification.entity.js';

export type ListerNotificationsItemReadModel = {
  identifiantUtilisateur: Email.ValueType;
  identifiantProjet: IdentifiantProjet.ValueType;
  date: DateTime.ValueType;
  typeNotification: NotificationEntity['typeNotification'];
  domaine: NotificationEntity['domaine'];
};

export type ListerNotificationsReadModel = {
  items: ReadonlyArray<ListerNotificationsItemReadModel>;
  range: RangeOptions;
  total: number;
};

export type ListerNotificationsQuery = Message<
  'Notification.Query.ListerNotifications',
  {
    identifiantUtilisateur: Email.RawType;
    range?: RangeOptions;
  },
  ListerNotificationsReadModel
>;

export type ListerNotificationsDependencies = {
  list: List;
};

// viovio join lauréat

export const registerListerNotificationsQuery = ({ list }: ListerNotificationsDependencies) => {
  const handler: MessageHandler<ListerNotificationsQuery> = async ({
    identifiantUtilisateur,
    range,
  }) => {
    const {
      items,
      range: listRange,
      total,
    } = await list<NotificationEntity>('notification', {
      where: {
        identifiantUtilisateur: Where.equal(identifiantUtilisateur),
      },
      orderBy: {
        date: 'descending',
      },
      range,
    });

    return {
      items: items.map(mapToReadModel),
      range: listRange,
      total,
    };
  };

  mediator.register('Notification.Query.ListerNotifications', handler);
};

const mapToReadModel = ({
  identifiantUtilisateur,
  identifiantProjet,
  typeNotification,
  domaine,
  date,
}: NotificationEntity): ListerNotificationsItemReadModel => ({
  identifiantUtilisateur: Email.convertirEnValueType(identifiantUtilisateur),
  identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
  typeNotification,
  domaine,
  date: DateTime.convertirEnValueType(date),
});
