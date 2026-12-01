import { When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import { DateTime } from '@potentiel-domain/common';
import { NotificationApplication } from '@potentiel-domain/notifications-application';

import type { PotentielWorld } from '../../potentiel.world.js';
import { listerNotificationsApplication } from '../helpers/listerNotificationsApplication.js';

Quand('la dreal supprime la notification application', async function (this: PotentielWorld) {
  try {
    const notificationsApplication = await listerNotificationsApplication(
      this.utilisateurWorld.drealFixture.email,
    );

    if (!notificationsApplication.length) {
      throw new Error('Aucune notification application trouvée');
    }

    const { typeNotification, domaine, identifiantProjet, date, identifiantUtilisateur } =
      notificationsApplication[0];

    await mediator.send<NotificationApplication.SupprimerNotificationApplicationUseCase>({
      type: 'NotificationApplication.UseCase.Supprimer',
      data: {
        typeNotificationValue: typeNotification.formatter(),
        domaine,
        identifiantProjetValue: identifiantProjet.formatter(),
        identifiantUtilisateurValue: identifiantUtilisateur.formatter(),
        dateValue: date.formatter(),
      },
    });
  } catch (error) {
    this.error = error as Error;
  }
});

Quand(
  'la dreal supprime une notification application inexistante',
  async function (this: PotentielWorld) {
    try {
      await mediator.send<NotificationApplication.SupprimerNotificationApplicationUseCase>({
        type: 'NotificationApplication.UseCase.Supprimer',
        data: {
          typeNotificationValue: NotificationApplication.TypeNotification.changement.formatter(),
          domaine: 'représentant-légal',
          identifiantProjetValue: this.lauréatWorld.identifiantProjet.formatter(),
          identifiantUtilisateurValue: this.utilisateurWorld.drealFixture.email,
          dateValue: DateTime.now().formatter(),
        },
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);
