import { type DataTable, When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import type { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import { convertFixtureFileToReadableStream, mapToExemple } from '#helpers';
import { dispositifDeStockageExempleMap } from '../../../../../candidature/candidature.exempleMap.js';
import type { PotentielWorld } from '../../../../../potentiel.world.js';
import type { ModifierDispositifDeStockage } from '../fixture/modifierDispositifDeStockage.fixture.js';

Quand(
  'le porteur enregistre un changement de dispositif de stockage du projet lauréat avec :',
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();
    const dispositifDeStockage = mapToExemple(exemple, dispositifDeStockageExempleMap);
    try {
      await enregistrerChangementDispositifDeStockage.call(
        this,
        this.lauréatWorld.identifiantProjet,
        dispositifDeStockage,
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'le porteur enregistre un changement de dispositif de stockage du projet lauréat avec une valeur identique',
  async function (this: PotentielWorld) {
    try {
      await enregistrerChangementDispositifDeStockage.call(
        this,
        this.lauréatWorld.identifiantProjet,
        this.candidatureWorld.importerCandidature.dépôtValue.dispositifDeStockage,
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  `un admin modifie le dispositif de stockage du projet lauréat avec :`,
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();

    const dispositifDeStockage = mapToExemple(exemple, dispositifDeStockageExempleMap);

    try {
      await modifierDispositifDeStockage.call(
        this,
        this.utilisateurWorld.dgecFixture.email,
        dispositifDeStockage,
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

async function enregistrerChangementDispositifDeStockage(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  dispositifDeStockageValue?: Partial<ModifierDispositifDeStockage['dispositifDeStockage']>,
) {
  const { enregistréLe, dispositifDeStockage, pièceJustificative, raison, enregistréPar } =
    this.lauréatWorld.installationWorld.dispositifDeStockageWorld.enregistrerChangementDispositifDeStockageFixture.créer(
      {
        dispositifDeStockage:
          dispositifDeStockageValue?.installationAvecDispositifDeStockage !== undefined
            ? {
                // otherwise typescript does not understand that dispositifDeStockageExemple.dispositifDeStockage is not undefined...
                installationAvecDispositifDeStockage:
                  dispositifDeStockageValue.installationAvecDispositifDeStockage,
                ...dispositifDeStockageValue,
              }
            : undefined,
      },
    );

  await mediator.send<Lauréat.Installation.EnregistrerChangementDispositifDeStockageUseCase>({
    type: 'Lauréat.Installation.UseCase.EnregistrerChangementDispositifDeStockage',
    data: {
      dispositifDeStockageValue: dispositifDeStockage,
      enregistréLeValue: enregistréLe,
      enregistréParValue: enregistréPar,
      identifiantProjetValue: identifiantProjet.formatter(),
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
      raisonValue: raison,
    },
  });
}

async function modifierDispositifDeStockage(
  this: PotentielWorld,
  modifiéPar: string,
  dispositifDeStockageExemple: Partial<ModifierDispositifDeStockage['dispositifDeStockage']>,
) {
  const { identifiantProjet } = this.lauréatWorld;

  const { dispositifDeStockage, dateModification, raison, pièceJustificative } =
    this.lauréatWorld.installationWorld.dispositifDeStockageWorld.modifierDispositifDeStockageFixture.créer(
      {
        dispositifDeStockage:
          dispositifDeStockageExemple.installationAvecDispositifDeStockage !== undefined
            ? {
                // otherwise typescript does not understand that dispositifDeStockageExemple.dispositifDeStockage is not undefined...
                installationAvecDispositifDeStockage:
                  dispositifDeStockageExemple.installationAvecDispositifDeStockage,
                ...dispositifDeStockageExemple,
              }
            : undefined,
      },
    );

  await mediator.send<Lauréat.Installation.ModifierDispositifDeStockageUseCase>({
    type: 'Lauréat.Installation.UseCase.ModifierDispositifDeStockage',
    data: {
      identifiantProjetValue: identifiantProjet.formatter(),
      dispositifDeStockageValue: dispositifDeStockage,
      modifiéLeValue: dateModification,
      modifiéParValue: modifiéPar,
      raisonValue: raison,
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
    },
  });
}
