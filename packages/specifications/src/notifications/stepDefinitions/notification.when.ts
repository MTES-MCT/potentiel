import { When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import { DateTime } from '@potentiel-domain/common';
import type { Notification } from '@potentiel-domain/notifications';

import type { PotentielWorld } from '../../potentiel.world.js';
import { listerNotifications } from '../helpers/listerNotifications.js';

Quand('la dreal marque la notification comme lue', async function (this: PotentielWorld) {
  try {
    const notifications = await listerNotifications(this.utilisateurWorld.drealFixture.email);

    if (!notifications.length) {
      throw new Error('Aucune notification  trouvée');
    }

    console.log('viovio coucou', notifications);

    const { domaine, identifiantProjet, date, identifiantUtilisateur } = notifications[0];

    await mediator.send<Notification.MarquerNotificationLueUseCase>({
      type: 'Notification.UseCase.MarquerNotificationLue',
      data: {
        domaineValue: domaine,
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
  'la dreal marque une notification inexistante comme lue',
  async function (this: PotentielWorld) {
    try {
      await mediator.send<Notification.MarquerNotificationLueUseCase>({
        type: 'Notification.UseCase.MarquerNotificationLue',
        data: {
          domaineValue: 'représentantLégal',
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
