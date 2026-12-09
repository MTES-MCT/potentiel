import { faker } from '@faker-js/faker';

import { Lauréat } from '@potentiel-domain/projet';

import {
  type FieldToExempleMapper,
  mapDateTime,
  mapToExemple,
  mapValueType,
  type PièceJustificative,
} from '#helpers';
import { AbstractFixture } from '../../../../../fixture.js';
import type { DocumentRaccordementWorld } from '../documentRaccordement.world.js';

export type ModifierDocument = {
  dateSignature: string;
  référenceDossier: string;
  document: PièceJustificative;
  estUnNouveauDocument: boolean;
  type: Lauréat.Raccordement.TypeDocumentsRaccordement.RawType;
};

export class ModifierDocumentFixture
  extends AbstractFixture<ModifierDocument>
  implements ModifierDocument
{
  #dateSignature!: string;
  get dateSignature(): string {
    return this.#dateSignature;
  }

  #document!: PièceJustificative;
  get document(): PièceJustificative {
    return this.#document;
  }

  #identifiantProjet!: string;
  get identifiantProjet(): string {
    return this.#identifiantProjet;
  }

  #référenceDossier!: string;
  get référenceDossier(): string {
    return this.#référenceDossier;
  }

  #estUnNouveauDocument!: boolean;
  get estUnNouveauDocument(): boolean {
    return this.#estUnNouveauDocument;
  }

  #type!: Lauréat.Raccordement.TypeDocumentsRaccordement.RawType;
  get type(): Lauréat.Raccordement.TypeDocumentsRaccordement.RawType {
    return this.#type;
  }

  #world: DocumentRaccordementWorld;

  constructor(world: DocumentRaccordementWorld) {
    super();
    this.#world = world;
  }

  créer(
    partialFixture: Partial<Readonly<ModifierDocument>> & {
      référenceDossier: string;
      type: Lauréat.Raccordement.TypeDocumentsRaccordement.RawType;
      identifiantProjet: string;
    },
  ): Readonly<ModifierDocument> {
    const fixture = {
      dateSignature: faker.date.recent().toISOString(),
      document: faker.potentiel.document(),
      estUnNouveauDocument: true,
      ...partialFixture,
    };

    this.#identifiantProjet = fixture.identifiantProjet;
    this.#dateSignature = fixture.dateSignature;
    this.#référenceDossier = fixture.référenceDossier;
    this.#document = fixture.document;
    this.#estUnNouveauDocument = fixture.estUnNouveauDocument;
    this.#type = fixture.type;
    this.aÉtéCréé = true;

    this.#world.ajouterDocument(fixture);

    return fixture;
  }

  mapExempleToFixtureValues(exemple: Record<string, string>) {
    const modifierDocumentMap: FieldToExempleMapper<ModifierDocument> = {
      dateSignature: ['La date de signature', mapDateTime],
      référenceDossier: ['La référence du dossier de raccordement'],
      type: [
        'type de document',
        mapValueType(Lauréat.Raccordement.TypeDocumentsRaccordement.convertirEnValueType),
      ],
    };

    return mapToExemple(exemple, modifierDocumentMap);
  }
}
