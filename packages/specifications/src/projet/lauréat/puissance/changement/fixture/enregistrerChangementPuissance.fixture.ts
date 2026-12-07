import { faker } from '@faker-js/faker';

import { appelsOffreData } from '@potentiel-domain/inmemory-referential';

import {
  type FieldToExempleMapper,
  mapDateTime,
  mapNumber,
  mapToExemple,
  type PièceJustificative,
} from '#helpers';
import { AbstractFixture } from '../../../../../fixture.js';

export type EnregistrerChangementPuissance = {
  readonly pièceJustificative: PièceJustificative;
  readonly demandéLe: string;
  readonly demandéPar: string;
  readonly raison: string;
  readonly ratioPuissance: number;
  readonly puissanceDeSite: number | undefined;
};

export class EnregistrerChangementPuissanceFixture
  extends AbstractFixture<EnregistrerChangementPuissance>
  implements EnregistrerChangementPuissance
{
  #pièceJustificative!: PièceJustificative;

  get pièceJustificative(): PièceJustificative {
    return this.#pièceJustificative;
  }

  #demandéLe!: string;

  get demandéLe(): string {
    return this.#demandéLe;
  }

  #demandéPar!: string;

  get demandéPar(): string {
    return this.#demandéPar;
  }

  #raison!: string;

  get raison(): string {
    return this.#raison;
  }

  #ratioPuissance!: number;

  get ratioPuissance(): number {
    return this.#ratioPuissance;
  }

  #puissanceDeSite?: number;

  get puissanceDeSite(): number | undefined {
    return this.#puissanceDeSite;
  }

  créer(
    partialData?: Partial<EnregistrerChangementPuissance> & { appelOffres?: string },
  ): Readonly<EnregistrerChangementPuissance> {
    const aoData = appelsOffreData.find((x) => x.id === partialData?.appelOffres);

    const fixture: EnregistrerChangementPuissance = {
      demandéLe: faker.date.recent().toISOString(),
      demandéPar: faker.internet.email(),
      raison: faker.company.catchPhrase(),
      pièceJustificative: faker.potentiel.document(),
      ratioPuissance: faker.number.float({ min: 0.9, max: 0.99, multipleOf: 0.01 }),
      puissanceDeSite:
        aoData?.champsSupplémentaires?.puissanceDeSite?.type === 'requis'
          ? faker.number.int({ min: 1, max: 100 })
          : undefined,
      ...partialData,
    };

    this.#demandéLe = fixture.demandéLe;
    this.#demandéPar = fixture.demandéPar;
    this.#raison = fixture.raison;
    this.#pièceJustificative = fixture.pièceJustificative;
    this.#ratioPuissance = fixture.ratioPuissance;
    this.#puissanceDeSite = fixture.puissanceDeSite;

    this.aÉtéCréé = true;
    return fixture;
  }

  mapExempleToFixtureValues(exemple: Record<string, string>) {
    const enregistrerChangementPuissanceMap: FieldToExempleMapper<EnregistrerChangementPuissance> =
      {
        ratioPuissance: ['ratio puissance', mapNumber],
        puissanceDeSite: ['puissance de site', mapNumber],
        demandéLe: [`date d'enregistrement`, mapDateTime],
      };

    return mapToExemple(exemple, enregistrerChangementPuissanceMap);
  }
}
