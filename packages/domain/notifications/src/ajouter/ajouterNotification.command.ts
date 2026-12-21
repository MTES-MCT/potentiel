import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';
import type { LoadAggregate } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { NotificationAggregate } from '../notification.aggregate.js';
import type { NotificationEventType } from '../saga/notification.saga.js';

export type AjouterNotificationCommand = Message<
  'Notification.Command.Ajouter',
  {
    identifiantUtilisateur: Email.ValueType;
    domaine: string;
    eventType: NotificationEventType;
    identifiantProjet: IdentifiantProjet.ValueType;
    date: DateTime.ValueType;
  }
>;

export const registerAjouterNotificationCommand = (loadAggregate: LoadAggregate) => {
  const handler: MessageHandler<AjouterNotificationCommand> = async ({
    identifiantUtilisateur,
    domaine,
    eventType,
    identifiantProjet,
    date,
  }) => {
    const notification = await loadAggregate(
      NotificationAggregate,
      `notification|${identifiantUtilisateur.formatter()}`,
      undefined,
    );

    await notification.ajouter({
      domaine,
      eventType,
      identifiantProjet,
      date,
    });
  };

  mediator.register('Notification.Command.Ajouter', handler);
};
