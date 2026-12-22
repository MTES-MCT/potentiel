import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';
import type { LoadAggregate } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { NotificationAggregate } from '../notification.aggregate.js';
import type { NotificationMarquéeLueEvent } from './marquerNotificationLue.event.js';

export type MarquerNotificationLueCommand = Message<
  'Notification.Command.MarquerNotificationLue',
  {
    identifiantUtilisateur: Email.ValueType;
    domaine: NotificationMarquéeLueEvent['payload']['domaine'];
    identifiantProjet: IdentifiantProjet.ValueType;
    date: DateTime.ValueType;
  }
>;

export const registerMarquerNotificationLueCommand = (loadAggregate: LoadAggregate) => {
  const handler: MessageHandler<MarquerNotificationLueCommand> = async ({
    identifiantUtilisateur,
    domaine,
    identifiantProjet,
    date,
  }) => {
    const notification = await loadAggregate(
      NotificationAggregate,
      `notification|${identifiantUtilisateur.formatter()}`,
      undefined,
    );

    await notification.marquerLue({
      domaine,
      identifiantProjet,
      date,
    });
  };

  mediator.register('Notification.Command.MarquerNotificationLue', handler);
};
