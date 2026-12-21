import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import type { NotificationMarquéeLueEvent } from './marquerNotificationLue.event.js';
import type { MarquerNotificationLueCommand } from './marquerNotificationLue.command.js';

export type MarquerNotificationLueUseCase = Message<
  'Notification.UseCase.MarquerNotificationLue',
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
      type: 'Notification.Command.MarquerNotificationLue',
      data: {
        domaine: domaineValue,
        identifiantProjet,
        identifiantUtilisateur,
        date,
      },
    });
  };
  mediator.register('Notification.UseCase.MarquerNotificationLue', runner);
};
