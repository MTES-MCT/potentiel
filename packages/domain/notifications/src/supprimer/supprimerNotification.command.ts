import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';
import type { LoadAggregate } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { NotificationAggregate } from '../notification.aggregate.js';
import type { NotificationSuppriméeEvent } from './supprimerNotification.event.js';

export type SupprimerNotificationCommand = Message<
  'Notification.Command.Supprimer',
  {
    identifiantUtilisateur: Email.ValueType;
    domaine: NotificationSuppriméeEvent['payload']['domaine'];
    identifiantProjet: IdentifiantProjet.ValueType;
    date: DateTime.ValueType;
  }
>;

export const registerSupprimerNotificationCommand = (loadAggregate: LoadAggregate) => {
  const handler: MessageHandler<SupprimerNotificationCommand> = async ({
    identifiantUtilisateur,
    domaine,
    identifiantProjet,
    date,
  }) => {
    const Notification = await loadAggregate(
      NotificationAggregate,
      `notification|${identifiantUtilisateur.formatter()}`,
      undefined,
    );

    await Notification.supprimer({
      domaine,
      identifiantProjet,
      date,
    });
  };

  mediator.register('Notification.Command.Supprimer', handler);
};
