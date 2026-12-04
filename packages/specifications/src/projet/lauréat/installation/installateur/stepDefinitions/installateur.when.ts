import { type DataTable, When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import type { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import { convertFixtureFileToReadableStream } from '#helpers';
import type { PotentielWorld } from '../../../../../potentiel.world.js';
import type { EnregistrerChangementInstallateur } from '../fixture/enregistrerChangementInstallateur.fixture.js';

Quand(
  /le porteur enregistre un changement d'installateur( avec une valeur identique)?$/,
  async function (this: PotentielWorld, avecValeurIdentique?: 'avec une valeur identique') {
    try {
      await enregistrerChangementInstallateur.call(
        this,
        this.lauréatWorld.identifiantProjet,
        avecValeurIdentique
          ? { installateur: this.candidatureWorld.importerCandidature.dépôtValue.installateur }
          : {},
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  `le porteur enregistre un changement d'installateur avec :`,
  async function (this: PotentielWorld, dataTable: DataTable) {
    try {
      await enregistrerChangementInstallateur.call(
        this,
        this.lauréatWorld.identifiantProjet,
        this.lauréatWorld.installationWorld.installateurWorld.enregistrerChangementInstallateurFixture.mapExempleToFixtureValues(
          dataTable.rowsHash(),
        ),
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /le DGEC validateur modifie l'installateur( avec une valeur identique)?$/,
  async function (this: PotentielWorld, avecValeurIdentique?: 'avec une valeur identique') {
    try {
      await modifierInstallateur.call(
        this,
        this.lauréatWorld.identifiantProjet,
        avecValeurIdentique
          ? this.candidatureWorld.importerCandidature.dépôtValue.installateur
          : undefined,
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

async function enregistrerChangementInstallateur(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  partialFixture: Partial<EnregistrerChangementInstallateur>,
) {
  const { enregistréLe, enregistréPar, installateur, pièceJustificative, raison } =
    this.lauréatWorld.installationWorld.installateurWorld.enregistrerChangementInstallateurFixture.créer(
      {
        ...partialFixture,
        enregistréPar: this.utilisateurWorld.dgecFixture.email,
      },
    );

  await mediator.send<Lauréat.Installation.EnregistrerChangementInstallateurUseCase>({
    type: 'Lauréat.Installateur.UseCase.EnregistrerChangement',
    data: {
      installateurValue: installateur,
      dateChangementValue: enregistréLe,
      identifiantUtilisateurValue: enregistréPar,
      identifiantProjetValue: identifiantProjet.formatter(),
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
      raisonValue: raison,
    },
  });
}

async function modifierInstallateur(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  installateurValue?: string,
) {
  const { modifiéLe, modifiéPar, installateur, pièceJustificative, raison } =
    this.lauréatWorld.installationWorld.installateurWorld.modifierInstallateurFixture.créer({
      modifiéPar: this.utilisateurWorld.dgecFixture.email,
      ...(installateurValue && { installateur: installateurValue }),
    });

  await mediator.send<Lauréat.Installation.ModifierInstallateurUseCase>({
    type: 'Lauréat.Installation.UseCase.ModifierInstallateur',
    data: {
      installateurValue: installateur,
      dateModificationValue: modifiéLe,
      identifiantUtilisateurValue: modifiéPar,
      identifiantProjetValue: identifiantProjet.formatter(),
      raisonValue: raison,
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
    },
  });
}
