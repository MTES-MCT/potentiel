import { DateTime, Email } from '@potentiel-domain/common';
import { type IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import {
  type FieldToExempleMapper,
  mapDateTime,
  mapToExemple,
  type PièceJustificative,
} from '#helpers';
import type { InstallationWorld } from '../installation.world.js';
import {
  type EnregistrerChangementDispositifDeStockage,
  EnregistrerChangementDispositifDeStockageFixture,
} from './fixture/enregistrerChangementDispositifStockage.fixture.js';
import { ModifierDispositifDeStockageFixture } from './fixture/modifierDispositifDeStockage.fixture.js';

export class DispositifDeStockageWorld {
  #modifierDispositifDeStockageFixture: ModifierDispositifDeStockageFixture;
  get modifierDispositifDeStockageFixture() {
    return this.#modifierDispositifDeStockageFixture;
  }

  #enregistrerChangementDispositifDeStockageFixture: EnregistrerChangementDispositifDeStockageFixture;
  get enregistrerChangementDispositifDeStockageFixture() {
    return this.#enregistrerChangementDispositifDeStockageFixture;
  }

  constructor(public readonly installationWorld: InstallationWorld) {
    this.#modifierDispositifDeStockageFixture = new ModifierDispositifDeStockageFixture();
    this.#enregistrerChangementDispositifDeStockageFixture =
      new EnregistrerChangementDispositifDeStockageFixture();
  }

  mapToExpected(): Lauréat.Installation.ConsulterInstallationReadModel['dispositifDeStockage'] {
    if (this.#enregistrerChangementDispositifDeStockageFixture.aÉtéCréé) {
      return Lauréat.Installation.DispositifDeStockage.convertirEnValueType(
        this.#enregistrerChangementDispositifDeStockageFixture.dispositifDeStockage,
      );
    }

    if (this.#modifierDispositifDeStockageFixture.aÉtéCréé) {
      return Lauréat.Installation.DispositifDeStockage.convertirEnValueType(
        this.#modifierDispositifDeStockageFixture.dispositifDeStockage,
      );
    }

    const dispositifDeStockageÀLaCandidature =
      this.installationWorld.lauréatWorld.candidatureWorld.importerCandidature.dépôtValue
        .dispositifDeStockage;

    return (
      dispositifDeStockageÀLaCandidature &&
      Lauréat.Installation.DispositifDeStockage.convertirEnValueType(
        dispositifDeStockageÀLaCandidature,
      )
    );
  }

  mapChangementDispositifDeStockageToExpected(identifiantProjet: IdentifiantProjet.ValueType) {
    if (!this.#enregistrerChangementDispositifDeStockageFixture.aÉtéCréé) {
      throw new Error(
        `Aucune information enregistrée n'a été créée pour le dispositif de stockage dans DispositifDeStockageWorld`,
      );
    }

    const expected: Lauréat.Installation.ConsulterChangementDispositifDeStockageReadModel = {
      identifiantProjet,
      changement: {
        enregistréLe: DateTime.convertirEnValueType(
          this.#enregistrerChangementDispositifDeStockageFixture.enregistréLe,
        ),
        enregistréPar: Email.convertirEnValueType(
          this.#enregistrerChangementDispositifDeStockageFixture.enregistréPar,
        ),
        dispositifDeStockage: Lauréat.Installation.DispositifDeStockage.convertirEnValueType(
          this.#enregistrerChangementDispositifDeStockageFixture.dispositifDeStockage,
        ),
        pièceJustificative: Lauréat.Installation.DocumentDispositifDeStockage.pièceJustificative({
          identifiantProjet: identifiantProjet.formatter(),
          enregistréLe: DateTime.convertirEnValueType(
            this.#enregistrerChangementDispositifDeStockageFixture.enregistréLe,
          ).formatter(),
          pièceJustificative:
            this.#enregistrerChangementDispositifDeStockageFixture.pièceJustificative,
        }),
        raison: this.#enregistrerChangementDispositifDeStockageFixture.raison,
      },
    };

    return expected;
  }

  mapJustificatifChangementDispositifDeStockageToExpected(): PièceJustificative | undefined {
    return this.#enregistrerChangementDispositifDeStockageFixture.pièceJustificative;
  }

  mapExempleToFixtureValues(exemple: Record<string, string>) {
    const dispositifDeStockageMap: FieldToExempleMapper<EnregistrerChangementDispositifDeStockage> =
      {
        enregistréLe: [`date`, mapDateTime],
      };

    return mapToExemple(exemple, dispositifDeStockageMap);
  }
}
