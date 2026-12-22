import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { type Joined, type List, type RangeOptions, Where } from '@potentiel-domain/entity';
import { IdentifiantProjet, type Lauréat } from '@potentiel-domain/projet';

import type { NotificationEntity } from '../notification.entity.js';
import type { NotificationEventType } from '../saga/notification.saga.js';

export type ListerNotificationsItemReadModel = {
  identifiantUtilisateur: Email.ValueType;
  identifiantProjet: IdentifiantProjet.ValueType;
  date: DateTime.ValueType;
  typeNotification: NotificationEntity['typeNotification'];
  domaine: NotificationEntity['domaine'];
  eventType: NotificationEntity['eventType'];
  nomProjet: string;
  estLue?: true;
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
    eventType?: Array<NotificationEventType>;
    appelOffre?: Array<string>;
    nomProjet?: string;
    estLue?: boolean;
    range?: RangeOptions;
  },
  ListerNotificationsReadModel
>;

export type ListerNotificationsDependencies = {
  list: List;
};

export const registerListerNotificationsQuery = ({ list }: ListerNotificationsDependencies) => {
  const handler: MessageHandler<ListerNotificationsQuery> = async ({
    identifiantUtilisateur,
    eventType,
    appelOffre,
    nomProjet,
    range,
    estLue,
  }) => {
    const {
      items,
      range: listRange,
      total,
    } = await list<NotificationEntity, Lauréat.LauréatEntity>('notification', {
      where: {
        identifiantUtilisateur: Where.equal(identifiantUtilisateur),
        eventType: eventType?.length ? Where.matchAny(eventType) : undefined,
        estLue:
          estLue === true ? Where.equal(true) : estLue === false ? Where.equalNull() : undefined,
      },
      orderBy: {
        date: 'descending',
      },
      range,
      join: {
        entity: 'lauréat',
        on: 'identifiantProjet',
        where: {
          appelOffre: appelOffre?.length ? Where.matchAny(appelOffre) : undefined,
          nomProjet: Where.like(nomProjet),
        },
      },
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
  eventType,
  date,
  estLue,
  lauréat: { nomProjet },
}: NotificationEntity & Joined<Lauréat.LauréatEntity>): ListerNotificationsItemReadModel => ({
  identifiantUtilisateur: Email.convertirEnValueType(identifiantUtilisateur),
  identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
  typeNotification,
  domaine,
  eventType,
  date: DateTime.convertirEnValueType(date),
  nomProjet,
  estLue,
});
