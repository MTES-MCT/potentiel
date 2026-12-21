import { DateTime, Email } from '@potentiel-domain/common';
import { Période } from '@potentiel-domain/periode';
import { IdentifiantProjet } from '@potentiel-domain/projet';

import { ImporterPériodeFixture } from './fixtures/importerPériode.fixture.js';
import { NotifierPériodeFixture } from './fixtures/notifierPériode.fixture.js';

export class PériodeWorld {
  #identifiantPériode!: Période.IdentifiantPériode.ValueType;
  get identifiantPériode() {
    return this.#identifiantPériode;
  }

  #importerPériodeFixture: ImporterPériodeFixture;

  #notifierPériodeFixture: NotifierPériodeFixture;

  get importerPériodeFixture() {
    return this.#importerPériodeFixture;
  }

  get notifierPériodeFixture() {
    return this.#notifierPériodeFixture;
  }

  constructor() {
    this.#identifiantPériode = Période.IdentifiantPériode.convertirEnValueType('PPE2 - Eolien#1');
    this.#notifierPériodeFixture = new NotifierPériodeFixture();
    this.#importerPériodeFixture = new ImporterPériodeFixture();
  }

  mapToExpected(
    identifiantPériode: Période.IdentifiantPériode.ValueType,
  ): Période.ConsulterPériodeReadModel {
    if (!this.#notifierPériodeFixture.aÉtéCréé && !this.#importerPériodeFixture.aÉtéCréé) {
      throw new Error(`Aucune période n'a été créée dans PériodeWorld`);
    }

    const statutPériode = this.#notifierPériodeFixture.aÉtéCréé
      ? Période.StatutPériode.notifiée
      : this.#importerPériodeFixture.aÉtéCréé
        ? Période.StatutPériode.importée
        : Période.StatutPériode.enAttenteDImport;

    const expected: Période.ConsulterPériodeReadModel = {
      identifiantPériode,
      statutPériode: statutPériode,
      ...(this.#notifierPériodeFixture.aÉtéCréé && {
        notifiéeLe: DateTime.convertirEnValueType(this.#notifierPériodeFixture.notifiéeLe),
        notifiéePar: Email.convertirEnValueType(this.#notifierPériodeFixture.notifiéePar),
      }),
      ...(this.#importerPériodeFixture.aÉtéCréé && {
        importéePar: Email.convertirEnValueType(this.#importerPériodeFixture.importéePar),
        importInitiéPar: Email.convertirEnValueType(this.#importerPériodeFixture.importéePar),
        importéeLe: DateTime.convertirEnValueType(this.#importerPériodeFixture.importéeLe),
      }),
      projetsEnErreur: this.#importerPériodeFixture.candidatsInvalides.map(
        (c) => IdentifiantProjet.convertirEnValueType(c.identifiant).numéroCRE,
      ),
    };

    return expected;
  }
}
