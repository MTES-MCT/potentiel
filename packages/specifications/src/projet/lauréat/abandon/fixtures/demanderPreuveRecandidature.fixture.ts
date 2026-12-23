import { faker } from '@faker-js/faker';

import { AbstractFixture } from '../../../../fixture.js';

interface DemanderPreuveRecandidatureAbandon {
  readonly demandéeLe: string;
  readonly identifiantProjet: string;
}

export class DemanderPreuveRecandidatureAbandonFixture
  extends AbstractFixture<DemanderPreuveRecandidatureAbandon>
  implements DemanderPreuveRecandidatureAbandon
{
  #demandéeLe!: string;
  #identifiantProjet!: string;

  get demandéeLe(): string {
    return this.#demandéeLe;
  }

  get identifiantProjet(): string {
    return this.#identifiantProjet;
  }

  créer(
    partialData: Partial<Readonly<DemanderPreuveRecandidatureAbandon>> & {
      identifiantProjet: string;
    },
  ): Readonly<DemanderPreuveRecandidatureAbandon> {
    const fixture: DemanderPreuveRecandidatureAbandon = {
      demandéeLe: faker.date.soon().toISOString(),
      ...partialData,
    };

    this.#demandéeLe = fixture.demandéeLe;
    this.#identifiantProjet = fixture.identifiantProjet;

    this.aÉtéCréé = true;
    return fixture;
  }
}
