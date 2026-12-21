import { Then as Alors } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import type { Notification } from '@potentiel-domain/notifications';
import { Lauréat } from '@potentiel-domain/projet';

import { convertFixtureFileToReadableStream, sleep } from '#helpers';
import type { PotentielWorld } from '../../potentiel.world.js';

Alors('une notification lue pour le projet lauréat', async function (this: PotentielWorld) {
  const identifiantProjet = this.lauréatWorld.identifiantProjet.formatter();

  const fixture =
    this.lauréatWorld.représentantLégalWorld.changementReprésentantLégalWorld.demanderOuEnregistrerChangementReprésentantLégalFixture.créer(
      {
        statut: Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.informationEnregistrée,
      },
    );

  await mediator.send<Lauréat.ReprésentantLégal.EnregistrerChangementReprésentantLégalUseCase>({
    type: 'Lauréat.ReprésentantLégal.UseCase.EnregistrerChangementReprésentantLégal',
    data: {
      identifiantProjetValue: identifiantProjet,
      nomReprésentantLégalValue: fixture.nomReprésentantLégal,
      typeReprésentantLégalValue: fixture.typeReprésentantLégal.formatter(),
      pièceJustificativeValue: convertFixtureFileToReadableStream(fixture.pièceJustificative),
      identifiantUtilisateurValue: fixture.demandéPar,
      dateChangementValue: fixture.demandéLe,
    },
  });

  await sleep(500);

  await mediator.send<Notification.MarquerNotificationLueUseCase>({
    type: 'Notification.UseCase.MarquerNotificationLue',
    data: {
      domaineValue: 'représentant-légal',
      identifiantProjetValue: this.lauréatWorld.identifiantProjet.formatter(),
      identifiantUtilisateurValue: this.utilisateurWorld.drealFixture.email,
      dateValue: fixture.demandéLe,
    },
  });
});
