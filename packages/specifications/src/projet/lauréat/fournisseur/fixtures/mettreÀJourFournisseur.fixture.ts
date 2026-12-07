import { faker } from '@faker-js/faker';

import { Candidature, type Lauréat } from '@potentiel-domain/projet';

import {
  type FieldToExempleMapper,
  mapDateTime,
  mapNumber,
  mapToExemple,
  type PièceJustificative,
} from '#helpers';
import { AbstractFixture } from '../../../../fixture.js';

export type MettreÀJourFournisseur = {
  readonly évaluationCarbone: number;
  readonly fournisseurs: Array<Lauréat.Fournisseur.Fournisseur.RawType>;
  readonly raison: string;
  readonly misAJourLe: string;
  readonly misAJourPar: string;

  readonly pièceJustificative: PièceJustificative;
};

export class MettreÀJourFournisseurFixture
  extends AbstractFixture<MettreÀJourFournisseur>
  implements MettreÀJourFournisseur
{
  #pièceJustificative!: PièceJustificative;

  get pièceJustificative(): MettreÀJourFournisseur['pièceJustificative'] {
    return this.#pièceJustificative;
  }

  #évaluationCarbone!: number;

  get évaluationCarbone(): number {
    return this.#évaluationCarbone;
  }

  #fournisseurs!: Array<Lauréat.Fournisseur.Fournisseur.RawType>;

  get fournisseurs() {
    return this.#fournisseurs;
  }

  #raison!: string;

  get raison(): string {
    return this.#raison;
  }

  #misAJourLe!: string;

  get misAJourLe(): string {
    return this.#misAJourLe;
  }

  #misAJourPar!: string;

  get misAJourPar(): string {
    return this.#misAJourPar;
  }

  créer(
    partialFixture: Partial<Readonly<MettreÀJourFournisseur>> & { misAJourPar: string },
  ): Readonly<MettreÀJourFournisseur> {
    const fixture = {
      misAJourLe: faker.date.recent().toISOString(),
      évaluationCarbone: faker.number.float({ fractionDigits: 4 }),
      fournisseurs: faker.helpers
        .arrayElements(Candidature.TypeFournisseur.typesFournisseur)
        .map((typeFournisseur) => ({
          typeFournisseur,
          nomDuFabricant: faker.company.name(),
          lieuDeFabrication: faker.location.country(),
        })),
      raison: faker.word.words(),
      pièceJustificative: faker.potentiel.document(),
      ...partialFixture,
    };

    this.#évaluationCarbone = fixture.évaluationCarbone;
    this.#misAJourLe = fixture.misAJourLe;
    this.#misAJourPar = fixture.misAJourPar;
    this.#fournisseurs = fixture.fournisseurs;
    this.#raison = fixture.raison;
    this.#pièceJustificative = fixture.pièceJustificative;

    this.aÉtéCréé = true;

    return fixture;
  }

  mapExempleToFixtureValues(exemple: Record<string, string>) {
    const mettreÀJourFournisseurMap: FieldToExempleMapper<MettreÀJourFournisseur> = {
      évaluationCarbone: ['évaluation carbone', mapNumber],
      misAJourLe: [`date d'enregistrement`, mapDateTime],
    };

    return mapToExemple(exemple, mettreÀJourFournisseurMap);
  }
}
