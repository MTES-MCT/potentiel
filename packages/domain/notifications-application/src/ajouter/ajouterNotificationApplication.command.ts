import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';
import type { LoadAggregate } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { NotificationApplicationAggregate } from '../notificationApplication.aggregate.js';
import type * as TypeNotification from '../typeNotification.valueType.js';
import type { NotificationApplicationAjoutéeEvent } from './ajouterNotificationApplication.event.js';

export type AjouterNotificationApplicationCommand = Message<
  'NotificationApplication.Command.Ajouter',
  {
    identifiantUtilisateur: Email.ValueType;
    typeNotification: TypeNotification.ValueType;
    domaine: NotificationApplicationAjoutéeEvent['payload']['domaine'];
    identifiantProjet: IdentifiantProjet.ValueType;
    date: DateTime.ValueType;
  }
>;

export const registerAjouterNotificationApplicationCommand = (loadAggregate: LoadAggregate) => {
  const handler: MessageHandler<AjouterNotificationApplicationCommand> = async ({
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

    await notificationApplication.ajouter({
      typeNotification,
      domaine,
      identifiantProjet,
      date,
    });
  };

  mediator.register('NotificationApplication.Command.Ajouter', handler);
};
