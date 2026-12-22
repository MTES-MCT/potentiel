import { faker } from '@faker-js/faker';

import { AbstractFixture } from '../../fixture.js';

type DésarchiverDemande = {
  désarchivéLe: string;
  désarchivéPar: string;
};

export class DésarchiverDemandeFixture extends AbstractFixture<DésarchiverDemande> {
  #values!: DésarchiverDemande;

  get values() {
    return this.#values;
  }

  créer(partialData?: Partial<DésarchiverDemande>): Readonly<DésarchiverDemande> {
    this.#values = {
      désarchivéLe: faker.date.recent().toISOString(),
      désarchivéPar: faker.internet.email(),
      ...partialData,
    };
    this.aÉtéCréé = true;
    return this.#values;
  }
}
