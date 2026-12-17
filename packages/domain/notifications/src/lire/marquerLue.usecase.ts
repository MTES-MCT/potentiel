import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import type { MarquerNotificationLueCommand } from './marquerLue.command.js';
import type { NotificationMarquéeLueEvent } from './marquerLue.event.js';

export type MarquerNotificationLueUseCase = Message<
  'Notification.UseCase.MarquerLue',
  {
    identifiantUtilisateurValue: string;
    identifiantProjetValue: string;
    dateValue: string;
    domaineValue: NotificationMarquéeLueEvent['payload']['domaine'];
  }
>;

export const registerMarquerNotificationLueUseCase = () => {
  const runner: MessageHandler<MarquerNotificationLueUseCase> = async ({
    domaineValue,
    identifiantProjetValue,
    identifiantUtilisateurValue,
    dateValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const identifiantUtilisateur = Email.convertirEnValueType(identifiantUtilisateurValue);
    const date = DateTime.convertirEnValueType(dateValue);

    await mediator.send<MarquerNotificationLueCommand>({
      type: 'Notification.Command.MarquerLue',
      data: {
        domaine: domaineValue,
        identifiantProjet,
        identifiantUtilisateur,
        date,
      },
    });
  };
  mediator.register('Notification.UseCase.MarquerLue', runner);
};
