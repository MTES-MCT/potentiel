import { DateTime, Email } from '@potentiel-domain/common';
import { type IdentifiantProjet, Éliminé } from '@potentiel-domain/projet';

import { ArchiverDemandeFixture } from '../../fixtures/archiverDemande.fixture.js';
import { DésarchiverDemandeFixture } from '../../fixtures/désarchiverDemande.fixture.js';
import { AccorderRecoursFixture } from './fixtures/accorderRecours.fixture.js';
import { AnnulerRecoursFixture } from './fixtures/annulerRecours.fixture.js';
import { DemanderRecoursFixture } from './fixtures/demanderRecours.fixture.js';
import { PasserRecoursEnInstructionFixture } from './fixtures/passerRecoursEnInstruction.fixture.js';
import { RejeterRecoursFixture } from './fixtures/rejeterRecours.fixture.js';

export class RecoursWord {
  #accorderRecoursFixture: AccorderRecoursFixture;

  get accorderRecoursFixture() {
    return this.#accorderRecoursFixture;
  }

  #annulerRecoursFixture: AnnulerRecoursFixture;

  get annulerRecoursFixture() {
    return this.#annulerRecoursFixture;
  }

  #rejeterRecoursFixture: RejeterRecoursFixture;

  get rejeterRecoursFixture() {
    return this.#rejeterRecoursFixture;
  }

  #demanderRecoursFixture: DemanderRecoursFixture;

  get demanderRecoursFixture() {
    return this.#demanderRecoursFixture;
  }

  #passerRecoursEnInstructionFixture: PasserRecoursEnInstructionFixture;

  get passerRecoursEnInstructionFixture() {
    return this.#passerRecoursEnInstructionFixture;
  }

  #archiverDemandeFixture: ArchiverDemandeFixture;
  get archiverDemandeFixture() {
    return this.#archiverDemandeFixture;
  }
  #désarchiverDemandeFixture: DésarchiverDemandeFixture;
  get désarchiverDemandeFixture() {
    return this.#désarchiverDemandeFixture;
  }

  get estArchivé() {
    return this.#archiverDemandeFixture.aÉtéCréé && !this.#désarchiverDemandeFixture.aÉtéCréé;
  }

  réinitialiserEnDemande() {
    this.#accorderRecoursFixture = new AccorderRecoursFixture();
    this.#annulerRecoursFixture = new AnnulerRecoursFixture();
    this.#rejeterRecoursFixture = new RejeterRecoursFixture();
    this.#passerRecoursEnInstructionFixture = new PasserRecoursEnInstructionFixture();
    this.#archiverDemandeFixture = new ArchiverDemandeFixture();
    this.#désarchiverDemandeFixture = new DésarchiverDemandeFixture();
  }

  constructor() {
    this.#accorderRecoursFixture = new AccorderRecoursFixture();
    this.#annulerRecoursFixture = new AnnulerRecoursFixture();
    this.#rejeterRecoursFixture = new RejeterRecoursFixture();
    this.#demanderRecoursFixture = new DemanderRecoursFixture();
    this.#passerRecoursEnInstructionFixture = new PasserRecoursEnInstructionFixture();
    this.#archiverDemandeFixture = new ArchiverDemandeFixture();
    this.#désarchiverDemandeFixture = new DésarchiverDemandeFixture();
  }

  mapToDemandeRecoursExpected(
    identifiantProjet: IdentifiantProjet.ValueType,
    statut: Éliminé.Recours.StatutRecours.ValueType,
  ): Éliminé.Recours.ConsulterDemandeRecoursReadModel {
    if (!this.#demanderRecoursFixture.aÉtéCréé) {
      throw new Error(`Aucune demande de recours n'a été créée dans RecoursWorld`);
    }

    const expected: Éliminé.Recours.ConsulterDemandeRecoursReadModel = {
      statut,
      identifiantProjet,
      autoritéCompétente: Éliminé.Recours.AutoritéCompétente.dgec,
      demande: {
        demandéLe: DateTime.convertirEnValueType(this.#demanderRecoursFixture.demandéLe),
        demandéPar: Email.convertirEnValueType(this.#demanderRecoursFixture.demandéPar),
        raison: this.#demanderRecoursFixture.raison,
        pièceJustificative: Éliminé.Recours.DocumentRecours.pièceJustificative({
          identifiantProjet: identifiantProjet.formatter(),
          demandéLe: DateTime.convertirEnValueType(
            this.#demanderRecoursFixture.demandéLe,
          ).formatter(),
          pièceJustificative: { format: this.#demanderRecoursFixture.pièceJustificative.format },
        }),
      },
    };

    // Instruction
    if (this.#passerRecoursEnInstructionFixture.aÉtéCréé) {
      expected.demande.instruction = {
        passéEnInstructionLe: DateTime.convertirEnValueType(
          this.#passerRecoursEnInstructionFixture.passéEnInstructionLe,
        ),
        passéEnInstructionPar: Email.convertirEnValueType(
          this.#passerRecoursEnInstructionFixture.passéEnInstructionPar,
        ),
      };
    }

    // Accord
    if (this.#accorderRecoursFixture.aÉtéCréé && !this.#archiverDemandeFixture.aÉtéCréé) {
      expected.demande.accord = {
        accordéLe: DateTime.convertirEnValueType(this.#accorderRecoursFixture.accordéLe),
        accordéPar: Email.convertirEnValueType(this.#accorderRecoursFixture.accordéPar),
        réponseSignée: Éliminé.Recours.DocumentRecours.recoursAccordé({
          identifiantProjet: identifiantProjet.formatter(),
          dateRéponseSignée: DateTime.convertirEnValueType(
            this.#accorderRecoursFixture.dateAccord,
          ).formatter(),
          réponseSignée: { format: this.#accorderRecoursFixture.réponseSignée.format },
        }),
      };
    }

    // Rejet ->
    if (this.#rejeterRecoursFixture.aÉtéCréé && !this.#archiverDemandeFixture.aÉtéCréé) {
      expected.demande.rejet = {
        rejetéLe: DateTime.convertirEnValueType(this.#rejeterRecoursFixture.rejetéLe),
        rejetéPar: Email.convertirEnValueType(this.#rejeterRecoursFixture.rejetéPar),
        réponseSignée: Éliminé.Recours.DocumentRecours.recoursRejeté({
          identifiantProjet: identifiantProjet.formatter(),
          rejetéLe: DateTime.convertirEnValueType(this.#rejeterRecoursFixture.rejetéLe).formatter(),
          réponseSignée: { format: this.#rejeterRecoursFixture.réponseSignée.format },
        }),
      };
    }

    return expected;
  }

  mapToRecoursExpected(
    identifiantProjet: IdentifiantProjet.ValueType,
    statut: Éliminé.Recours.StatutRecours.ValueType,
  ): Éliminé.Recours.ConsulterRecoursReadModel {
    if (!this.#demanderRecoursFixture.aÉtéCréé) {
      throw new Error(`Aucune demande de recours n'a été créée dans RecoursWorld`);
    }

    const expected: Éliminé.Recours.ConsulterRecoursReadModel = {
      statut,
      identifiantProjet,
      dateDemande: DateTime.convertirEnValueType(this.#demanderRecoursFixture.demandéLe),
      accord:
        this.#accorderRecoursFixture.aÉtéCréé && !this.estArchivé
          ? {
              date: DateTime.convertirEnValueType(this.#accorderRecoursFixture.accordéLe),
              réponseSignée: Éliminé.Recours.DocumentRecours.recoursAccordé({
                identifiantProjet: identifiantProjet.formatter(),
                dateRéponseSignée: this.#accorderRecoursFixture.dateAccord,
                réponseSignée: this.#accorderRecoursFixture.réponseSignée,
              }),
              dateRéponseSignée: DateTime.convertirEnValueType(
                this.#accorderRecoursFixture.dateAccord,
              ),
            }
          : undefined,
    };

    return expected;
  }
}
