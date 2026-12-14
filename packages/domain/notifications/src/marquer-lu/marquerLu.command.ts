import { type Message, type MessageHandler, mediator } from 'mediateur';

import type { DateTime, Email } from '@potentiel-domain/common';
import type { LoadAggregate } from '@potentiel-domain/core';
import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { NotificationAggregate } from '../notification.aggregate.js';
import type { NotificationMarquéeLueEvent } from './marquerLu.event.js';

export type MarquerLuCommand = Message<
  'Notification.Command.MarquerLu',
  {
    identifiantUtilisateur: Email.ValueType;
    domaine: NotificationMarquéeLueEvent['payload']['domaine'];
    identifiantProjet: IdentifiantProjet.ValueType;
    date: DateTime.ValueType;
  }
>;

export const registerMarquerLuCommand = (loadAggregate: LoadAggregate) => {
  const handler: MessageHandler<MarquerLuCommand> = async ({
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

    await notification.supprimer({
      domaine,
      identifiantProjet,
      date,
    });
  };

  mediator.register('Notification.Command.MarquerLu', handler);
};
