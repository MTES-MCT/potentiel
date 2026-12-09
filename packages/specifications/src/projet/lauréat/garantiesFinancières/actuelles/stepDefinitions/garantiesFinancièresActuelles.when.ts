import { type DataTable, When as Quand } from '@cucumber/cucumber';

import type { PotentielWorld } from '../../../../../potentiel.world.js';
import type { ModifierGarantiesFinancières } from '../fixtures/modifierGarantiesFinancières.fixture.js';
import {
  enregistrerAttestation,
  enregistrerGarantiesFinancièresActuelles,
  modifierGarantiesFinancièresActuelles,
} from './garantiesFinancièresActuelles.given.js';

Quand(
  `un admin modifie les garanties financières actuelles du projet lauréat avec :`,
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();
    try {
      await modifierGarantiesFinancièresActuelles.call(
        this,
        this.lauréatWorld.identifiantProjet,
        this.lauréatWorld.garantiesFinancièresWorld.actuelles.modifier.mapExempleToFixtureValues(
          exemple,
        ),
      );
    } catch (e) {
      this.error = e as Error;
    }
  },
);

Quand(
  `un admin modifie les garanties financières actuelles du projet lauréat`,
  async function (this: PotentielWorld) {
    try {
      await modifierGarantiesFinancièresActuelles.call(
        this,
        this.lauréatWorld.identifiantProjet,
        {},
      );
    } catch (e) {
      this.error = e as Error;
    }
  },
);

Quand(
  `un admin modifie les garanties financières actuelles du projet lauréat avec les mêmes valeurs`,
  async function (this: PotentielWorld) {
    const { type, dateÉchéance, dateConstitution, attestation } = this.lauréatWorld
      .garantiesFinancièresWorld.actuelles.modifier.aÉtéCréé
      ? this.lauréatWorld.garantiesFinancièresWorld.actuelles.modifier
      : this.lauréatWorld.garantiesFinancièresWorld.actuelles.enregistrer;

    try {
      await modifierGarantiesFinancièresActuelles.call(this, this.lauréatWorld.identifiantProjet, {
        type,
        dateÉchéance,
        dateConstitution,
        attestation,
        estUnNouveauDocument: false,
      } satisfies Partial<ModifierGarantiesFinancières>);
    } catch (e) {
      this.error = e as Error;
    }
  },
);

Quand(
  /un porteur enregistre l'attestation des garanties financières actuelles pour le projet lauréat$/,
  async function (this: PotentielWorld) {
    try {
      await enregistrerAttestation.call(this, this.lauréatWorld.identifiantProjet, {});
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  `un porteur enregistre l'attestation des garanties financières actuelles pour le projet lauréat avec :`,
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();

    try {
      await enregistrerAttestation.call(
        this,
        this.lauréatWorld.identifiantProjet,
        this.lauréatWorld.garantiesFinancièresWorld.actuelles.enregistrerAttestation.mapExempleToFixtureValues(
          exemple,
        ),
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  `la DREAL enregistre les garanties financières actuelles pour le projet lauréat`,
  async function (this: PotentielWorld) {
    try {
      await enregistrerGarantiesFinancièresActuelles.call(
        this,
        this.lauréatWorld.identifiantProjet,
        {},
      );
    } catch (e) {
      this.error = e as Error;
    }
  },
);
Quand(
  `la DREAL enregistre les garanties financières actuelles pour le projet lauréat avec :`,
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();

    try {
      await enregistrerGarantiesFinancièresActuelles.call(
        this,
        this.lauréatWorld.identifiantProjet,
        this.lauréatWorld.garantiesFinancièresWorld.actuelles.enregistrer.mapExempleToFixtureValues(
          exemple,
        ),
      );
    } catch (e) {
      this.error = e as Error;
    }
  },
);
