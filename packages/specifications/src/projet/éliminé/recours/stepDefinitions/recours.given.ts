import { type DataTable, Given as EtantDonné } from '@cucumber/cucumber';
import { faker } from '@faker-js/faker';
import { match } from 'ts-pattern';

import { DateTime } from '@potentiel-domain/common';

import type { PotentielWorld } from '../../../../potentiel.world.js';
import {
  accorderRecours,
  annulerDemandeRecours,
  archiverDemandeRecours,
  créerDemandeRecours,
  passerDemandeRecoursEnInstruction,
  rejeterDemandeRecours,
} from './recours.when.js';

EtantDonné(
  /une demande de recours en cours pour le projet éliminé avec :$/,
  async function (this: PotentielWorld, datatable: DataTable) {
    const exemple = datatable.rowsHash();
    await créerDemandeRecours.call(
      this,
      this.éliminéWorld.identifiantProjet.formatter(),
      exemple['date de la demande']
        ? DateTime.convertirEnValueType(new Date(exemple['date de la demande'])).formatter()
        : undefined,
    );
  },
);

EtantDonné(
  /une (nouvelle )?demande de recours (en cours|accordée|rejetée|en instruction|annulée|archivée) pour le projet éliminé$/,
  async function (
    this: PotentielWorld,
    nouvelle: string | undefined,
    statut: 'en cours' | 'accordée' | 'rejetée' | 'en instruction' | 'annulée' | 'archivée',
  ) {
    let dateNouvelleDemande: DateTime.RawType | undefined;
    if (nouvelle) {
      dateNouvelleDemande = faker.date
        .between({
          from: new Date(this.éliminéWorld.recoursWorld.demanderRecoursFixture.demandéLe),
          to: new Date(),
        })
        .toISOString() as DateTime.RawType;
      this.éliminéWorld.recoursWorld.réinitialiserEnDemande();
    }
    await créerDemandeRecours.call(
      this,
      this.éliminéWorld.identifiantProjet.formatter(),
      dateNouvelleDemande,
    );
    await match(statut)
      .with('en cours', () => Promise.resolve())
      .with('accordée', () => accorderRecours.call(this))
      .with('rejetée', () => rejeterDemandeRecours.call(this))
      .with('en instruction', () => passerDemandeRecoursEnInstruction.call(this))
      .with('annulée', () => annulerDemandeRecours.call(this))
      .with('archivée', () => archiverDemandeRecours.call(this))
      .exhaustive();
  },
);
