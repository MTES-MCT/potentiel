import { When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import { Candidature, type IdentifiantProjet, type Lauréat } from '@potentiel-domain/projet';

import { convertFixtureFileToReadableStream } from '#helpers';
import type { PotentielWorld } from '../../../../../potentiel.world.js';

Quand(
  /le DGEC validateur modifie la typologie( avec une valeur identique)?$/,
  async function (this: PotentielWorld, avecValeurIdentique?: 'avec une valeur identique') {
    try {
      const { identifiantProjet } = this.lauréatWorld;
      await modifierTypologieInstallation.call(
        this,
        identifiantProjet,
        avecValeurIdentique
          ? this.candidatureWorld.importerCandidature.dépôtValue.typologieInstallation
          : undefined,
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'le DGEC validateur modifie la typologie du projet avec un jeu de typologies identiques',
  async function (this: PotentielWorld) {
    try {
      await modifierTypologieInstallation.call(this, this.lauréatWorld.identifiantProjet, [
        { typologie: 'bâtiment.neuf' },
        { typologie: 'bâtiment.neuf' },
      ]);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

export async function modifierTypologieInstallation(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  value?: { typologie: string; détails?: string }[],
) {
  const { modifiéeLe, modifiéePar, typologieInstallation, raison, pièceJustificative } =
    this.lauréatWorld.installationWorld.typologieInstallationWorld.modifierTypologieInstallationFixture.créer(
      {
        modifiéePar: this.utilisateurWorld.dgecFixture.email,
        ...(value && { typologieInstallation: value }),
      },
    );

  await mediator.send<Lauréat.Installation.ModifierTypologieInstallationUseCase>({
    type: 'Lauréat.Installation.UseCase.ModifierTypologieInstallation',
    data: {
      typologieInstallationValue: typologieInstallation.map((t) =>
        Candidature.TypologieInstallation.convertirEnValueType(t).formatter(),
      ),
      dateModificationValue: modifiéeLe,
      identifiantUtilisateurValue: modifiéePar,
      identifiantProjetValue: identifiantProjet.formatter(),
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
      raisonValue: raison,
    },
  });
}
