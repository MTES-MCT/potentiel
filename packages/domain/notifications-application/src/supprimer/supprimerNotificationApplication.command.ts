import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';
import type { LoadAggregate } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { NotificationApplicationAggregate } from '../notificationApplication.aggregate.js';
import type * as TypeNotification from '../typeNotification.valueType.js';
import type { NotificationApplicationSuppriméeEvent } from './supprimerNotificationApplication.event.js';

export type SupprimerNotificationApplicationCommand = Message<
  'NotificationApplication.Command.Supprimer',
  {
    identifiantUtilisateur: Email.ValueType;
    typeNotification: TypeNotification.ValueType;
    domaine: NotificationApplicationSuppriméeEvent['payload']['domaine'];
    identifiantProjet: IdentifiantProjet.ValueType;
    date: DateTime.ValueType;
  }
>;

export const registerSupprimerNotificationApplicationCommand = (loadAggregate: LoadAggregate) => {
  const handler: MessageHandler<SupprimerNotificationApplicationCommand> = async ({
    identifiantUtilisateur,
    typeNotification,
    domaine,
    identifiantProjet,
    date,
  }) => {
    const notificationApplication = await loadAggregate(
      NotificationApplicationAggregate,
      `notification-application|${identifiantUtilisateur.formatter()}`,
      undefined,
    );

    await notificationApplication.supprimer({
      typeNotification,
      domaine,
      identifiantProjet,
      date,
    });
  };

  mediator.register('NotificationApplication.Command.Supprimer', handler);
};
