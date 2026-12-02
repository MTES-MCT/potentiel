import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import type { SupprimerNotificationCommand } from './supprimerNotification.command.js';
import type { NotificationSuppriméeEvent } from './supprimerNotification.event.js';

export type SupprimerNotificationUseCase = Message<
  'Notification.UseCase.Supprimer',
  {
    identifiantUtilisateurValue: string;
    identifiantProjetValue: string;
    dateValue: string;
    domaine: NotificationSuppriméeEvent['payload']['domaine'];
  }
>;

export const registerSupprimerNotificationUseCase = () => {
  const runner: MessageHandler<SupprimerNotificationUseCase> = async ({
    domaine,
    identifiantProjetValue,
    identifiantUtilisateurValue,
    dateValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const identifiantUtilisateur = Email.convertirEnValueType(identifiantUtilisateurValue);
    const date = DateTime.convertirEnValueType(dateValue);

    await mediator.send<SupprimerNotificationCommand>({
      type: 'Notification.Command.Supprimer',
      data: {
        domaine,
        identifiantProjet,
        identifiantUtilisateur,
        date,
      },
    });
  };
  mediator.register('Notification.UseCase.Supprimer', runner);
};
