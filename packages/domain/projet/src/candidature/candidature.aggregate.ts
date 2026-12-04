import { match, P } from 'ts-pattern';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import { AbstractAggregate } from '@potentiel-domain/core';

import type { FournisseurImportéEvent } from '../lauréat/fournisseur/index.js';
import {
  GarantiesFinancièresRequisesPourAppelOffreError,
  TypeGarantiesFinancièresNonDisponiblePourAppelOffreError,
} from '../lauréat/garanties-financières/garantiesFinancières.error.js';
import type { GarantiesFinancières } from '../lauréat/garanties-financières/index.js';
import type { ProjetAggregateRoot } from '../projet.aggregateRoot.js';
import { AucuneModificationApportéeError, ChampNonAttenduError } from '../projet.error.js';
import {
  AttestationNonGénéréeError,
  AutorisationRequiseError,
  CandidatureDéjàImportéeError,
  CandidatureDéjàNotifiéeError,
  CandidatureNonNotifiéeError,
  CandidatureNonTrouvéeError,
  ChampRequisError,
  DateAutorisationError,
  FonctionManquanteError,
  NomManquantError,
  PériodeAppelOffreLegacyError,
  StatutNonModifiableAprèsNotificationError,
  TechnologieIndisponibleError,
  TechnologieRequiseError,
  TypeGarantiesFinancièresNonModifiableAprèsNotificationError,
  VolumeRéservéIndisponiblePourLeStatutError,
  VolumeRéservéNonAttenduPourLaPériodeError,
  VolumeRéservéRequisError,
} from './candidature.error.js';
import type { CandidatureEvent } from './candidature.event.js';
import type {
  CandidatureCorrigéeEvent,
  CandidatureCorrigéeEventV1,
} from './corriger/candidatureCorrigée.event.js';
import type { CorrigerCandidatureOptions } from './corriger/corrigerCandidature.options.js';
import type { DétailCandidatureImportéEvent } from './détail/importer/détailCandidatureImporté.event.js';
import type { ImporterDétailCandidatureOptions } from './détail/importer/importerDétailCandidature.options.js';
import type {
  CandidatureImportéeEvent,
  CandidatureImportéeEventV1,
  DétailsFournisseursCandidatureImportésEvent,
} from './importer/candidatureImportée.event.js';
import type { ImporterCandidatureOptions } from './importer/importerCandidature.options.js';
import { Dépôt, Instruction } from './index.js';
import type {
  CandidatureNotifiéeEvent,
  CandidatureNotifiéeEventV1,
  CandidatureNotifiéeEventV2,
} from './notifier/candidatureNotifiée.event.js';
import type { NotifierOptions } from './notifier/notifierCandidature.options.js';
import * as TypeTechnologie from './typeTechnologie.valueType.js';

type CandidatureBehaviorOptions = CorrigerCandidatureOptions | ImporterCandidatureOptions;

export class CandidatureAggregate extends AbstractAggregate<
  CandidatureEvent,
  'candidature',
  ProjetAggregateRoot
> {
  get projet() {
    return this.parent;
  }

  #dépôt?: Dépôt.ValueType;
  #instruction?: Instruction.ValueType;
  #estNotifiée: boolean = false;
  #notifiéeLe?: DateTime.ValueType;
  #notifiéePar?: Email.ValueType;

  get estNotifiée() {
    return !!this.notifiéeLe;
  }

  get notifiéeLe() {
    if (!this.#notifiéeLe) {
      throw new CandidatureNonNotifiéeError();
    }
    return this.#notifiéeLe;
  }

  get notifiéePar() {
    if (!this.#notifiéePar) {
      throw new CandidatureNonNotifiéeError();
    }
    return this.#notifiéePar;
  }

  get statut() {
    if (!this.#instruction) {
      throw new CandidatureNonTrouvéeError();
    }
    return this.#instruction.statut;
  }

  get dépôt() {
    if (!this.#dépôt) {
      throw new CandidatureNonTrouvéeError();
    }
    return this.#dépôt;
  }
  get instruction() {
    if (!this.#instruction) {
      throw new CandidatureNonTrouvéeError();
    }
    return this.#instruction;
  }

  get nomProjet() {
    return this.dépôt.nomProjet;
  }

  get nomReprésentantLégal() {
    return this.dépôt.nomReprésentantLégal;
  }

  get emailContact() {
    return this.dépôt.emailContact;
  }

  get sociétéMère() {
    return this.dépôt.sociétéMère;
  }

  get puissance() {
    return this.dépôt.puissance;
  }

  get prixRéférence() {
    return this.dépôt.prixReference;
  }

  get garantiesFinancières() {
    return this.dépôt.garantiesFinancières;
  }

  get typeActionnariat() {
    return this.dépôt.actionnariat;
  }

  get technologie(): TypeTechnologie.ValueType<AppelOffre.Technologie> {
    return TypeTechnologie.déterminer({
      appelOffre: this.projet.appelOffre,
      projet: {
        technologie: this.dépôt.technologie?.type ?? 'N/A',
      },
    });
  }

  get volumeRéservé() {
    if (!this.#instruction) {
      throw new CandidatureNonTrouvéeError();
    }
    return this.#instruction.volumeRéservé;
  }

  get noteTotale() {
    return this.instruction.noteTotale;
  }

  get localité() {
    return this.dépôt.localité;
  }

  get nomCandidat() {
    return this.dépôt.nomCandidat;
  }

  get evaluationCarboneSimplifiée() {
    return this.dépôt.evaluationCarboneSimplifiée;
  }

  get fournisseurs() {
    return this.dépôt.fournisseurs;
  }

  get installateur() {
    return this.dépôt.installateur;
  }

  get natureDeLExploitation() {
    return this.dépôt.natureDeLExploitation;
  }

  async importer(candidature: ImporterCandidatureOptions) {
    this.vérifierSiLaCandidatureADéjàÉtéImportée();
    this.vérifierQueLaPériodeEstValide();
    this.vérifierChampsSupplémentaires(candidature);
    this.vérifierDateAutorisation(candidature);
    this.vérifierTechnologie(candidature);
    this.vérifierVolumeRéservé(candidature);

    if (candidature.instruction.statut.estClassé()) {
      this.vérifierSiLesGarantiesFinancièresSontValides(candidature.dépôt.garantiesFinancières);
    }

    const eventCandidatureImportée: CandidatureImportéeEvent = {
      type: 'CandidatureImportée-V2',
      payload: {
        identifiantProjet: this.projet.identifiantProjet.formatter(),
        ...candidature.instruction.formatter(),
        ...candidature.dépôt.formatter(),
        puissance: this.convertirPuissanceEnMwc(candidature.dépôt.puissance),
        puissanceDeSite: candidature.dépôt.puissanceDeSite
          ? this.convertirPuissanceEnMwc(candidature.dépôt.puissanceDeSite)
          : undefined,
        importéLe: candidature.importéLe.formatter(),
        importéPar: candidature.importéPar.formatter(),
      },
    };

    await this.publish(eventCandidatureImportée);

    await this.importerDétailCandidature({
      détail: candidature.détail,
      importéLe: candidature.importéLe,
      importéPar: candidature.importéPar,
    });
  }

  async corriger(candidature: CorrigerCandidatureOptions) {
    this.vérifierQueLaCandidatureExiste();
    this.vérifierQueLeStatutEstModifiable(candidature);
    this.vérifierQueLeTypeDesGarantiesFinancièresEstModifiable(candidature);
    this.vérifierQueLaRégénérationDeLAttestionEstPossible(candidature);
    this.vérifierChampsSupplémentaires(candidature);
    this.vérifierDateAutorisation(candidature);
    this.vérifierTechnologie(candidature);
    this.vérifierQueLaCorrectionEstJustifiée(candidature);
    this.vérifierVolumeRéservé(candidature);

    if (candidature.instruction.statut.estClassé()) {
      this.vérifierSiLesGarantiesFinancièresSontValides(candidature.dépôt.garantiesFinancières);
    }

    const event: CandidatureCorrigéeEvent = {
      type: 'CandidatureCorrigée-V2',
      payload: {
        identifiantProjet: this.projet.identifiantProjet.formatter(),
        ...candidature.instruction.formatter(),
        ...candidature.dépôt.formatter(),
        corrigéLe: candidature.corrigéLe.formatter(),
        corrigéPar: candidature.corrigéPar.formatter(),
        doitRégénérerAttestation: candidature.doitRégénérerAttestation,
        détailsMisÀJour: candidature.détail ? true : undefined,
      },
    };

    await this.publish(event);

    if (candidature.détail) {
      await this.importerDétailCandidature({
        détail: candidature.détail,
        importéLe: candidature.corrigéLe,
        importéPar: candidature.corrigéPar,
      });
    }
  }

  async notifier({
    notifiéeLe,
    notifiéePar,
    validateur,
    attestation: { format },
  }: NotifierOptions) {
    this.vérifierQueLaCandidatureExiste();
    if (this.#estNotifiée) {
      throw new CandidatureDéjàNotifiéeError(this.projet.identifiantProjet);
    }

    if (!validateur.fonction) {
      throw new FonctionManquanteError();
    }

    if (!validateur.nomComplet) {
      throw new NomManquantError();
    }

    const event: CandidatureNotifiéeEvent = {
      type: 'CandidatureNotifiée-V3',
      payload: {
        identifiantProjet: this.projet.identifiantProjet.formatter(),
        statut: this.statut.formatter(),
        notifiéeLe: notifiéeLe.formatter(),
        notifiéePar: notifiéePar.formatter(),
        validateur,
        attestation: {
          format,
        },
      },
    };

    await this.publish(event);
  }

  private convertirPuissanceEnMwc(puissance: number) {
    if (!this.projet.appelOffre.puissanceInitialeCandidatureEnKWc) {
      return puissance;
    }

    return Number((puissance / 1000).toFixed(6));
  }

  private async importerDétailCandidature({
    détail,
    importéLe,
    importéPar,
  }: ImporterDétailCandidatureOptions) {
    const eventDétailCandidatureImporté: DétailCandidatureImportéEvent = {
      type: 'DétailCandidatureImporté-V1',
      payload: {
        identifiantProjet: this.projet.identifiantProjet.formatter(),
        détail,
        importéLe: importéLe.formatter(),
        importéPar: importéPar.formatter(),
      },
    };

    await this.publish(eventDétailCandidatureImporté);
  }

  private vérifierQueLeTypeDesGarantiesFinancièresEstModifiable(
    candidature: CorrigerCandidatureOptions,
  ) {
    if (this.#estNotifiée) {
      if (candidature.dépôt.garantiesFinancières) {
        if (!this.dépôt.garantiesFinancières?.estÉgaleÀ(candidature.dépôt.garantiesFinancières)) {
          throw new TypeGarantiesFinancièresNonModifiableAprèsNotificationError();
        }
      } else if (this.dépôt.garantiesFinancières) {
        throw new TypeGarantiesFinancièresNonModifiableAprèsNotificationError();
      }
    }
  }

  private vérifierQueLeStatutEstModifiable(candidature: CorrigerCandidatureOptions) {
    if (this.#estNotifiée && !candidature.instruction.statut.estÉgaleÀ(this.instruction.statut)) {
      throw new StatutNonModifiableAprèsNotificationError();
    }
  }

  private vérifierQueLaCorrectionEstJustifiée({ dépôt, instruction }: CorrigerCandidatureOptions) {
    if (dépôt.estÉgaleÀ(this.dépôt) && instruction.estÉgaleÀ(this.instruction)) {
      throw new AucuneModificationApportéeError();
    }
  }

  private vérifierQueLaRégénérationDeLAttestionEstPossible(
    candidature: CorrigerCandidatureOptions,
  ) {
    if (!this.#estNotifiée && candidature.doitRégénérerAttestation) {
      throw new AttestationNonGénéréeError();
    }
  }

  vérifierQueLaCandidatureExiste() {
    if (!this.exists) {
      throw new CandidatureNonTrouvéeError();
    }
  }

  private vérifierQueLaPériodeEstValide() {
    if (this.projet.période.type === 'legacy') {
      throw new PériodeAppelOffreLegacyError(
        this.projet.identifiantProjet.appelOffre,
        this.projet.identifiantProjet.période,
      );
    }
  }

  private vérifierSiLaCandidatureADéjàÉtéImportée() {
    if (this.#dépôt) {
      throw new CandidatureDéjàImportéeError();
    }
  }

  private vérifierChampsSupplémentaires({ dépôt }: CandidatureBehaviorOptions) {
    const cdcActuel = this.projet.cahierDesChargesActuel;

    if (cdcActuel.estChampRequis('coefficientKChoisi') && dépôt.coefficientKChoisi === undefined) {
      throw new ChampRequisError('choix du coefficient K');
    }

    if (
      !cdcActuel.estChampRequisOuOptionnel('coefficientKChoisi') &&
      dépôt.coefficientKChoisi !== undefined
    ) {
      throw new ChampNonAttenduError('choix du coefficient K');
    }

    if (cdcActuel.estChampRequis('puissanceDeSite') && dépôt.puissanceDeSite === undefined) {
      throw new ChampRequisError('puissance de site');
    }

    if (
      !cdcActuel.estChampRequisOuOptionnel('puissanceDeSite') &&
      dépôt.puissanceDeSite !== undefined
    ) {
      throw new ChampNonAttenduError('puissance de site');
    }

    if (cdcActuel.estChampRequis('installateur') && !dépôt.installateur) {
      throw new ChampRequisError('installateur');
    }

    if (!cdcActuel.estChampRequisOuOptionnel('installateur') && dépôt.installateur) {
      throw new ChampNonAttenduError('installateur');
    }

    if (cdcActuel.estChampRequis('typologieInstallation') && !dépôt.typologieInstallation.length) {
      throw new ChampRequisError('typologie installation');
    }

    if (
      !cdcActuel.estChampRequisOuOptionnel('typologieInstallation') &&
      dépôt.typologieInstallation.length > 0
    ) {
      throw new ChampNonAttenduError('typologie installation');
    }

    if (
      cdcActuel.estChampRequis('natureDeLExploitation') &&
      dépôt.natureDeLExploitation === undefined
    ) {
      throw new ChampRequisError("nature de l'exploitation");
    }

    if (
      !cdcActuel.estChampRequisOuOptionnel('natureDeLExploitation') &&
      dépôt.natureDeLExploitation
    ) {
      throw new ChampNonAttenduError("nature de l'exploitation");
    }

    if (
      cdcActuel.estChampRequis('dispositifDeStockage') &&
      dépôt.dispositifDeStockage === undefined
    ) {
      throw new ChampRequisError('dispositif de stockage');
    }

    if (
      !cdcActuel.estChampRequisOuOptionnel('dispositifDeStockage') &&
      dépôt.dispositifDeStockage !== undefined
    ) {
      throw new ChampNonAttenduError('dispositif de stockage');
    }

    if (
      cdcActuel.estChampRequis('autorisation') &&
      (!dépôt.autorisation?.date || !dépôt.autorisation?.numéro)
    ) {
      throw new AutorisationRequiseError();
    }
  }

  private vérifierDateAutorisation({ dépôt }: CandidatureBehaviorOptions) {
    if (dépôt.autorisation?.date.estDansLeFutur()) {
      throw new DateAutorisationError();
    }
  }

  private vérifierTechnologie({ dépôt }: CandidatureBehaviorOptions) {
    if (this.projet.appelOffre.multiplesTechnologies) {
      if (dépôt.technologie.estNonApplicable()) {
        throw new TechnologieRequiseError();
      }
    } else if (
      !dépôt.technologie.estNonApplicable() &&
      !dépôt.technologie.estÉgaleÀ(
        TypeTechnologie.convertirEnValueType(this.projet.appelOffre.technologie),
      )
    ) {
      throw new TechnologieIndisponibleError();
    }
  }

  private vérifierVolumeRéservé({ instruction }: CandidatureBehaviorOptions) {
    if (!this.parent.période.volumeRéservé && instruction.volumeRéservé !== undefined) {
      throw new VolumeRéservéNonAttenduPourLaPériodeError();
    }

    if (this.parent.période.volumeRéservé && instruction.volumeRéservé === undefined) {
      throw new VolumeRéservéRequisError();
    }

    if (instruction.statut.estÉliminé() && instruction.volumeRéservé === true) {
      throw new VolumeRéservéIndisponiblePourLeStatutError();
    }
  }

  // Logique métier identique à celle de l'agrégat GarantiesFinancières,
  // qui n'est pas réutilisée pour des raisons d'optimisation du chargement de l'agrégat Candidature
  private vérifierSiLesGarantiesFinancièresSontValides(
    garantiesFinancières: GarantiesFinancières.ValueType | undefined,
  ) {
    if (
      !garantiesFinancières &&
      this.projet.cahierDesChargesActuel.estSoumisAuxGarantiesFinancières()
    ) {
      throw new GarantiesFinancièresRequisesPourAppelOffreError();
    }
    const typesDisponibles =
      this.projet.appelOffre.garantiesFinancières.typeGarantiesFinancièresDisponibles;
    if (garantiesFinancières?.type && !typesDisponibles.includes(garantiesFinancières.type.type)) {
      throw new TypeGarantiesFinancièresNonDisponiblePourAppelOffreError();
    }
  }

  apply(event: CandidatureEvent): void {
    match(event)
      .with(
        {
          type: 'CandidatureImportée-V1',
        },
        (event) => this.applyCandidatureImportéeV1(event),
      )
      .with(
        {
          type: 'DétailsFournisseursCandidatureImportés-V1',
        },
        (event) => this.applyFournisseursImportésEventPayload(event),
      )
      .with(
        {
          type: 'CandidatureImportée-V2',
        },
        (event) => this.applyCandidatureImportée(event),
      )
      .with(
        {
          type: 'CandidatureCorrigée-V1',
        },
        (event) => this.applyCandidatureCorrigéeV1(event),
      )
      .with(
        {
          type: 'CandidatureCorrigée-V2',
        },
        (event) => this.applyCandidatureCorrigée(event),
      )
      .with(
        {
          type: P.union(
            'CandidatureNotifiée-V1',
            'CandidatureNotifiée-V2',
            'CandidatureNotifiée-V3',
          ),
        },
        (event) => this.applyCandidatureNotifiée(event),
      )
      .with({ type: 'DétailCandidatureImporté-V1' }, (_) => {})
      .exhaustive();
  }

  private applyCandidatureImportéeV1({ payload }: CandidatureImportéeEventV1) {
    this.applyCommonEventPayload(payload);
  }

  private applyCandidatureImportée({ payload }: CandidatureImportéeEvent) {
    this.applyCommonEventPayload(payload);
    this.applyFournisseurEventPayload(payload.fournisseurs);
  }

  private applyCandidatureCorrigéeV1({ payload }: CandidatureCorrigéeEventV1) {
    this.applyCommonEventPayload(payload);
  }

  private applyCandidatureCorrigée({ payload }: CandidatureCorrigéeEvent) {
    this.applyCommonEventPayload(payload);
    this.applyFournisseurEventPayload(payload.fournisseurs);
  }

  private applyFournisseursImportésEventPayload({
    payload,
  }: DétailsFournisseursCandidatureImportésEvent) {
    this.applyFournisseurEventPayload(payload.fournisseurs);
  }

  private applyCandidatureNotifiée(
    this: CandidatureAggregate,
    event: CandidatureNotifiéeEvent | CandidatureNotifiéeEventV1 | CandidatureNotifiéeEventV2,
  ) {
    this.#estNotifiée = true;
    this.#notifiéeLe = DateTime.convertirEnValueType(event.payload.notifiéeLe);
    this.#notifiéePar = Email.convertirEnValueType(event.payload.notifiéePar);
  }

  private applyCommonEventPayload(
    payload:
      | CandidatureImportéeEvent['payload']
      | CandidatureCorrigéeEventV1['payload']
      | CandidatureImportéeEventV1['payload']
      | CandidatureCorrigéeEvent['payload'],
  ) {
    this.#dépôt = Dépôt.convertirEnValueType({
      fournisseurs: [],
      typologieInstallation: [],
      ...payload,
    });
    this.#instruction = Instruction.convertirEnValueType(payload);
  }

  private applyFournisseurEventPayload(
    fournisseurs:
      | FournisseurImportéEvent['payload']['fournisseurs']
      | CandidatureImportéeEvent['payload']['fournisseurs'],
  ) {
    this.#dépôt = Dépôt.convertirEnValueType({
      ...this.dépôt.formatter(),
      fournisseurs,
    });
  }
}
