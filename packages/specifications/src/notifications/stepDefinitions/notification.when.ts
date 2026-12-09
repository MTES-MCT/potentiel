import { When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import { DateTime } from '@potentiel-domain/common';
import type { Notification } from '@potentiel-domain/notifications';

import type { PotentielWorld } from '../../potentiel.world.js';
import { listerNotifications } from '../helpers/listerNotifications.js';

Quand('la dreal supprime la notification', async function (this: PotentielWorld) {
  try {
    const notifications = await listerNotifications(this.utilisateurWorld.drealFixture.email);

    if (!notifications.length) {
      throw new Error('Aucune notification  trouvée');
    }

    const { domaine, identifiantProjet, date, identifiantUtilisateur } = notifications[0];

    await mediator.send<Notification.SupprimerNotificationUseCase>({
      type: 'Notification.UseCase.Supprimer',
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

Quand('la dreal supprime une notification  inexistante', async function (this: PotentielWorld) {
  try {
    await mediator.send<Notification.SupprimerNotificationUseCase>({
      type: 'Notification.UseCase.Supprimer',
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
});
