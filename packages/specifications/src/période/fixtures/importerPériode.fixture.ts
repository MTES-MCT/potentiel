import { faker } from '@faker-js/faker';

import type { Candidature, IdentifiantProjet } from '@potentiel-domain/projet';

import { AbstractFixture } from '../../fixture.js';

export type CandidatAvecInstruction = {
  dépôt: Candidature.Dépôt.RawType;
  instruction: Candidature.Instruction.RawType;
  identifiant: IdentifiantProjet.RawType;
};

interface ImporterPériode {
  readonly estImportée: boolean;
  readonly importéeLe: string;
  readonly importéePar: string;
  readonly candidats: Array<CandidatAvecInstruction>;
  readonly candidatsValides: Array<CandidatAvecInstruction>;
  readonly candidatsInvalides: Array<CandidatAvecInstruction>;
}

export class ImporterPériodeFixture
  extends AbstractFixture<ImporterPériode>
  implements ImporterPériode
{
  #estImportée!: boolean;

  get estImportée(): ImporterPériode['estImportée'] {
    return this.#estImportée;
  }

  #candidats!: Array<CandidatAvecInstruction>;

  get candidats(): ImporterPériode['candidats'] {
    return this.#candidats;
  }

  #candidatsValides: Array<CandidatAvecInstruction> = [];

  get candidatsValides(): ImporterPériode['candidatsValides'] {
    return this.#candidatsValides;
  }

  #candidatsInvalides: Array<CandidatAvecInstruction> = [];

  get candidatsInvalides(): ImporterPériode['candidatsInvalides'] {
    return this.#candidatsInvalides;
  }

  #importéeLe!: string;

  get importéeLe(): string {
    return this.#importéeLe;
  }

  #importéePar!: string;

  get importéePar(): string {
    return this.#importéePar;
  }

  ajouterCandidatsÀImporter(candidats: CandidatAvecInstruction[]) {
    this.#candidatsValides = candidats;
  }

  ajouterCandidatsInvalides(candidats: CandidatAvecInstruction[]) {
    this.#candidatsInvalides = candidats;
  }

  créer(partialFixture?: Partial<ImporterPériode>): ImporterPériode {
    const fixture: ImporterPériode = {
      estImportée: true,
      importéeLe: this.#importéeLe ?? faker.date.soon().toISOString(),
      importéePar: this.#importéePar ?? faker.internet.email(),
      candidatsValides: this.#candidatsValides ?? [],
      candidatsInvalides: this.#candidatsInvalides ?? [],
      candidats: [...this.candidatsValides, ...this.candidatsInvalides],
      ...partialFixture,
    };

    this.#importéeLe = fixture.importéeLe;
    this.#importéePar = fixture.importéePar;
    this.aÉtéCréé = true;

    this.#candidats = fixture.candidats;
    this.#candidatsValides = fixture.candidatsValides;
    this.#candidatsInvalides = fixture.candidatsInvalides;

    return fixture;
  }
}
