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
  type EnregistrerChangementInstallateur,
  EnregistrerChangementInstallateurFixture,
} from './fixture/enregistrerChangementInstallateur.fixture.js';
import { ModifierInstallateurFixture } from './fixture/modifierInstallateur.fixture.js';

export class InstallateurWorld {
  #modifierInstallateurFixture: ModifierInstallateurFixture;
  get modifierInstallateurFixture() {
    return this.#modifierInstallateurFixture;
  }

  #enregistrerChangementInstallateurFixture: EnregistrerChangementInstallateurFixture;
  get enregistrerChangementInstallateurFixture() {
    return this.#enregistrerChangementInstallateurFixture;
  }

  constructor(public readonly installationWorld: InstallationWorld) {
    this.#modifierInstallateurFixture = new ModifierInstallateurFixture();
    this.#enregistrerChangementInstallateurFixture = new EnregistrerChangementInstallateurFixture();
  }

  mapToExpected(): Lauréat.Installation.ConsulterInstallationReadModel['installateur'] {
    if (this.#enregistrerChangementInstallateurFixture.aÉtéCréé) {
      return this.#enregistrerChangementInstallateurFixture.installateur;
    }

    if (this.#modifierInstallateurFixture.aÉtéCréé) {
      return this.#modifierInstallateurFixture.installateur;
    }

    return (
      this.installationWorld.lauréatWorld.candidatureWorld.importerCandidature.dépôtValue
        .installateur ?? ''
    );
  }

  mapChangementInstallateurToExpected(identifiantProjet: IdentifiantProjet.ValueType) {
    if (!this.#enregistrerChangementInstallateurFixture.aÉtéCréé) {
      throw new Error(
        `Aucune information enregistrée n'a été créée pour installateur dans InstallateurWorld`,
      );
    }

    const expected: Lauréat.Installation.ConsulterChangementInstallateurReadModel = {
      identifiantProjet,
      changement: {
        enregistréLe: DateTime.convertirEnValueType(
          this.#enregistrerChangementInstallateurFixture.enregistréLe,
        ),
        enregistréPar: Email.convertirEnValueType(
          this.#enregistrerChangementInstallateurFixture.enregistréPar,
        ),
        installateur: this.#enregistrerChangementInstallateurFixture.installateur,
        pièceJustificative: Lauréat.Installation.DocumentInstallateur.pièceJustificative({
          identifiantProjet: identifiantProjet.formatter(),
          enregistréLe: this.#enregistrerChangementInstallateurFixture.enregistréLe,
          pièceJustificative: {
            format: this.#enregistrerChangementInstallateurFixture.pièceJustificative?.format,
          },
        }),
        raison: this.#enregistrerChangementInstallateurFixture.raison,
      },
    };

    return expected;
  }

  mapJustificatifChangementInstallateurToExpected(): PièceJustificative | undefined {
    return this.#enregistrerChangementInstallateurFixture.pièceJustificative;
  }

  mapExempleToFixtureValues(exemple: Record<string, string>) {
    const installateurMap: FieldToExempleMapper<EnregistrerChangementInstallateur> = {
      enregistréLe: [`date`, mapDateTime],
    };

    return mapToExemple(exemple, installateurMap);
  }
}
