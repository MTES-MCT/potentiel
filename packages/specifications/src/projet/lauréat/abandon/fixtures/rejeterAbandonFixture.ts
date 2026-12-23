import { faker } from '@faker-js/faker';

import type { PièceJustificative } from '#helpers';
import { AbstractFixture } from '../../../../fixture.js';

interface RejeterAbandon {
  readonly réponseSignée: PièceJustificative;
  readonly rejetéeLe: string;
  readonly rejetéePar: string;
}

export class RejeterAbandonFixture
  extends AbstractFixture<RejeterAbandon>
  implements RejeterAbandon
{
  #réponseSignée!: PièceJustificative;
  get réponseSignée(): PièceJustificative {
    return this.#réponseSignée;
  }

  #rejetéeLe!: string;

  get rejetéeLe(): string {
    return this.#rejetéeLe;
  }

  #rejetéePar!: string;

  get rejetéePar(): string {
    return this.#rejetéePar;
  }

  créer(partialData?: Partial<RejeterAbandon>): RejeterAbandon {
    const fixture: RejeterAbandon = {
      rejetéeLe: faker.date.soon().toISOString(),
      rejetéePar: faker.internet.email(),
      réponseSignée: faker.potentiel.document(),
      ...partialData,
    };

    this.#rejetéeLe = fixture.rejetéeLe;
    this.#rejetéePar = fixture.rejetéePar;
    this.#réponseSignée = fixture.réponseSignée;

    this.aÉtéCréé = true;
    return fixture;
  }
}
