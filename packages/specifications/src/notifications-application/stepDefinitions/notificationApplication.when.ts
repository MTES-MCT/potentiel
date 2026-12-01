import { When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import { DateTime } from '@potentiel-domain/common';
import type { NotificationApplication } from '@potentiel-domain/notifications-application';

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

    const { domaine, identifiantProjet, dateChangement, identifiantUtilisateur } =
      notificationsApplication[0];

    await mediator.send<NotificationApplication.SupprimerNotificationApplicationUseCase>({
      type: 'NotificationApplication.UseCase.Supprimer',
      data: {
        domaine,
        identifiantProjetValue: identifiantProjet.formatter(),
        identifiantUtilisateurValue: identifiantUtilisateur.formatter(),
        dateChangementValue: dateChangement.formatter(),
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
          domaine: 'représentant-légal',
          identifiantProjetValue: this.lauréatWorld.identifiantProjet.formatter(),
          identifiantUtilisateurValue: this.utilisateurWorld.drealFixture.email,
          dateChangementValue: DateTime.now().formatter(),
        },
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);
