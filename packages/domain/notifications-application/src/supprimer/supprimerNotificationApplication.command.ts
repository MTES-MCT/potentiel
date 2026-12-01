import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';
import type { LoadAggregate } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { NotificationApplicationAggregate } from '../notificationApplication.aggregate.js';
import type { NotificationApplicationSuppriméeEvent } from './supprimerNotificationApplication.event.js';

export type SupprimerNotificationApplicationCommand = Message<
  'NotificationApplication.Command.Supprimer',
  {
    identifiantUtilisateur: Email.ValueType;
    domaine: NotificationApplicationSuppriméeEvent['payload']['domaine'];
    identifiantProjet: IdentifiantProjet.ValueType;
    dateChangement: DateTime.ValueType;
  }
>;

export const registerSupprimerNotificationApplicationCommand = (loadAggregate: LoadAggregate) => {
  const handler: MessageHandler<SupprimerNotificationApplicationCommand> = async ({
    identifiantUtilisateur,
    domaine,
    identifiantProjet,
    dateChangement,
  }) => {
    const notificationApplication = await loadAggregate(
      NotificationApplicationAggregate,
      `notification-application|${identifiantUtilisateur.formatter()}`,
      undefined,
    );

    await notificationApplication.supprimer({
      domaine,
      identifiantProjet,
      dateChangement,
    });
  };

  mediator.register('NotificationApplication.Command.Supprimer', handler);
};
