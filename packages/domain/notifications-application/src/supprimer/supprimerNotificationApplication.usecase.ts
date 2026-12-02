import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import type { SupprimerNotificationApplicationCommand } from './supprimerNotificationApplication.command.js';
import type { NotificationApplicationSuppriméeEvent } from './supprimerNotificationApplication.event.js';

export type SupprimerNotificationApplicationUseCase = Message<
  'NotificationApplication.UseCase.Supprimer',
  {
    identifiantUtilisateurValue: string;
    identifiantProjetValue: string;
    dateValue: string;
    domaine: NotificationApplicationSuppriméeEvent['payload']['domaine'];
  }
>;

export const registerSupprimerNotificationApplicationUseCase = () => {
  const runner: MessageHandler<SupprimerNotificationApplicationUseCase> = async ({
    domaine,
    identifiantProjetValue,
    identifiantUtilisateurValue,
    dateValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const identifiantUtilisateur = Email.convertirEnValueType(identifiantUtilisateurValue);
    const date = DateTime.convertirEnValueType(dateValue);

    await mediator.send<SupprimerNotificationApplicationCommand>({
      type: 'NotificationApplication.Command.Supprimer',
      data: {
        domaine,
        identifiantProjet,
        identifiantUtilisateur,
        date,
      },
    });
  };
  mediator.register('NotificationApplication.UseCase.Supprimer', runner);
};
