import { type DataTable, When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import type { Lauréat } from '@potentiel-domain/projet';

import { convertFixtureFileToReadableStream } from '../../../../helpers/convertFixtureFileToReadable.js';
import type { PotentielWorld } from '../../../../potentiel.world.js';

Quand(
  /la dgec modifie le nom du projet( avec la même valeur)?$/,
  async function (this: PotentielWorld, avecLaMêmeValeur?: 'avec la même valeur') {
    try {
      const { modifiéLe, modifiéPar, nomProjet, raison, pièceJustificative } =
        this.lauréatWorld.modifierNomProjetFixture.créer({
          modifiéPar: this.utilisateurWorld.dgecFixture.email,
          nomProjet: avecLaMêmeValeur
            ? this.candidatureWorld.importerCandidature.dépôtValue.nomProjet
            : undefined,
        });

      await mediator.send<Lauréat.ModifierNomProjetUseCase>({
        type: 'Lauréat.UseCase.ModifierNomProjet',
        data: {
          identifiantProjetValue: this.lauréatWorld.identifiantProjet.formatter(),
          modifiéParValue: modifiéPar,
          modifiéLeValue: modifiéLe,
          nomProjetValue: nomProjet,
          raisonValue: raison,
          pièceJustificativeValue:
            pièceJustificative && convertFixtureFileToReadableStream(pièceJustificative),
        },
      });
    } catch (e) {
      this.error = e as Error;
    }
  },
);

Quand(
  /un porteur enregistre un changement de nom du projet( avec la même valeur)?$/,
  async function (this: PotentielWorld, avecLaMêmeValeur?: 'avec la même valeur') {
    try {
      const { enregistréPar, enregistréLe, nomProjet, raison, pièceJustificative } =
        this.lauréatWorld.enregistrerChangementNomProjetFixture.créer({
          enregistréPar: this.utilisateurWorld.porteurFixture.email,
          nomProjet: avecLaMêmeValeur
            ? this.candidatureWorld.importerCandidature.dépôtValue.nomProjet
            : undefined,
        });

      await mediator.send<Lauréat.EnregistrerChangementNomProjetUseCase>({
        type: 'Lauréat.UseCase.EnregistrerChangementNomProjet',
        data: {
          identifiantProjetValue: this.lauréatWorld.identifiantProjet.formatter(),
          enregistréParValue: enregistréPar,
          enregistréLeValue: enregistréLe,
          nomProjetValue: nomProjet,
          raisonValue: raison,
          pièceJustificativeValue:
            pièceJustificative && convertFixtureFileToReadableStream(pièceJustificative),
        },
      });
    } catch (e) {
      this.error = e as Error;
    }
  },
);

Quand(
  `le porteur enregistre un changement de nom du projet avec :`,
  async function (this: PotentielWorld, dataTable: DataTable) {
    try {
      const partialFixture =
        this.lauréatWorld.enregistrerChangementNomProjetFixture.mapExempleToFixtureValues(
          dataTable.rowsHash(),
        );

      const { enregistréPar, enregistréLe, nomProjet, raison, pièceJustificative } =
        this.lauréatWorld.enregistrerChangementNomProjetFixture.créer({
          enregistréPar: this.utilisateurWorld.porteurFixture.email,
          ...partialFixture,
        });

      await mediator.send<Lauréat.EnregistrerChangementNomProjetUseCase>({
        type: 'Lauréat.UseCase.EnregistrerChangementNomProjet',
        data: {
          identifiantProjetValue: this.lauréatWorld.identifiantProjet.formatter(),
          enregistréParValue: enregistréPar,
          enregistréLeValue: enregistréLe,
          nomProjetValue: nomProjet,
          raisonValue: raison,
          pièceJustificativeValue:
            pièceJustificative && convertFixtureFileToReadableStream(pièceJustificative),
        },
      });
    } catch (e) {
      this.error = e as Error;
    }
  },
);
