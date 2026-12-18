import { faker } from '@faker-js/faker';

import { AbstractFixture } from '../../fixture.js';

type ArchiverDemande = {
  archivéLe: string;
  archivéPar: string;
};

export class ArchiverDemandeFixture extends AbstractFixture<ArchiverDemande> {
  #values!: ArchiverDemande;

  get values() {
    return this.#values;
  }

  créer(partialData?: Partial<ArchiverDemande>): Readonly<ArchiverDemande> {
    this.#values = {
      archivéLe: faker.date.recent().toISOString(),
      archivéPar: faker.internet.email(),
      ...partialData,
    };
    this.aÉtéCréé = true;
    return this.#values;
  }
}
