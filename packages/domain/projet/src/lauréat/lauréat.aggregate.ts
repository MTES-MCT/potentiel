import { match } from 'ts-pattern';

import { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime } from '@potentiel-domain/common';
import { AbstractAggregate, type AggregateType } from '@potentiel-domain/core';

import { GarantiesFinancières } from '#lauréat/garanties-financières';
import { Candidature } from '../index.js';
import type { ProjetAggregateRoot } from '../projet.aggregateRoot.js';
import { AucuneModificationApportéeError } from '../projet.error.js';
import { AbandonAggregate } from './abandon/abandon.aggregate.js';
import { AchèvementAggregate } from './achèvement/achèvement.aggregate.js';
import { ActionnaireAggregate } from './actionnaire/actionnaire.aggregate.js';
import type { CahierDesChargesChoisiEvent } from './cahierDesCharges/choisir/cahierDesChargesChoisi.event.js';
import type { ChoisirCahierDesChargesOptions } from './cahierDesCharges/choisir/choisirCahierDesCharges.option.js';
import { DélaiAggregate } from './délai/délai.aggregate.js';
import { FournisseurAggregate } from './fournisseur/fournisseur.aggregate.js';
import { GarantiesFinancièresAggregate } from './garanties-financières/garantiesFinancières.aggregate.js';
import { StatutLauréat } from './index.js';
import { InstallationAggregate } from './installation/installation.aggregate.js';
import {
  CahierDesChargesIndisponibleError,
  ChangementImpossibleCarProjetAbandonnéError,
  ChangementImpossibleCarProjetAchevéError,
  LauréatDéjàNotifiéError,
  LauréatNonNotifiéError,
  LauréatNonTrouvéError,
  LauréatSansNomProjetError,
  ProjetAvecDemandeAbandonEnCoursError,
  RetourAuCahierDesChargesInitialImpossibleError,
} from './lauréat.error.js';
import type { LauréatEvent } from './lauréat.event.js';
import { NatureDeLExploitationAggregate } from './nature-de-l-exploitation/natureDeLExploitation.aggregate.js';
import type { ChangementNomProjetEnregistréEvent } from './nom-projet/changement/enregistrerChangementNomProjet/enregistrerChangementNomProjet.event.js';
import type { EnregistrerChangementNomProjetOptions } from './nom-projet/changement/enregistrerChangementNomProjet/enregistrerChangementNomProjet.options.js';
import type { ModifierNomProjetOptions } from './nom-projet/modifier/modifierNomProjet.option.js';
import type { NomProjetModifiéEvent } from './nom-projet/modifier/nomProjetModifié.event.js';
import type {
  LauréatNotifiéEvent,
  LauréatNotifiéV1Event,
  NomEtLocalitéLauréatImportésEvent,
} from './notifier/lauréatNotifié.event.js';
import type { NotifierOptions } from './notifier/notifierLauréat.option.js';
import { PowerPurchaseAgreementAggregate } from './power-purchase-agreement/powerPurchaseAgreement.aggregate.js';
import { ProducteurAggregate } from './producteur/producteur.aggregate.js';
import { PuissanceAggregate } from './puissance/puissance.aggregate.js';
import { RaccordementAggregate } from './raccordement/raccordement.aggregate.js';
import { ReprésentantLégalAggregate } from './représentantLégal/représentantLégal.aggregate.js';
import type { ModifierSiteDeProductionOptions } from './site-de-production/modifierSiteDeProduction.option.js';
import type { SiteDeProductionModifiéEvent } from './site-de-production/siteDeProductionModifié.event.js';
import type { ModifierStatutLauréatOptions } from './statut/modifierStatutLauréat.option.js';
import type { StatutLauréatModifiéEvent } from './statut/statutModifié.event.js';
import { TâcheAggregate } from './tâche/tâche.aggregate.js';
import { TâchePlanifiéeAggregate } from './tâche-planifiée/tâchePlanifiée.aggregate.js';

export class LauréatAggregate extends AbstractAggregate<
  LauréatEvent,
  'lauréat',
  ProjetAggregateRoot
> {
  #nomProjet?: string;
  #localité?: Candidature.Localité.ValueType;
  #coordonnées?: Candidature.Coordonnées.ValueType;
  #référenceCahierDesCharges: AppelOffre.RéférenceCahierDesCharges.ValueType =
    AppelOffre.RéférenceCahierDesCharges.initial;

  get projet() {
    return this.parent;
  }

  #notifiéLe?: DateTime.ValueType;
  get notifiéLe() {
    if (!this.#notifiéLe) {
      throw new LauréatNonNotifiéError();
    }

    return this.#notifiéLe;
  }

  #estNotifié: boolean = false;
  get estNotifié() {
    return this.#estNotifié;
  }

  #statut: StatutLauréat.ValueType = StatutLauréat.actif;
  get statut() {
    this.vérifierQueLeLauréatExiste();

    return this.#statut;
  }

  get référenceCahierDesCharges() {
    return this.#référenceCahierDesCharges;
  }

  #abandon!: AggregateType<AbandonAggregate>;
  get abandon() {
    return this.#abandon;
  }

  #achèvement!: AggregateType<AchèvementAggregate>;
  get achèvement() {
    return this.#achèvement;
  }

  #powerPurchaseAgreement!: AggregateType<PowerPurchaseAgreementAggregate>;
  get powerPurchaseAgreement() {
    return this.#powerPurchaseAgreement;
  }

  #producteur!: AggregateType<ProducteurAggregate>;
  get producteur() {
    return this.#producteur;
  }

  #puissance!: AggregateType<PuissanceAggregate>;
  get puissance() {
    return this.#puissance;
  }

  #actionnaire!: AggregateType<ActionnaireAggregate>;
  get actionnaire() {
    return this.#actionnaire;
  }

  #représentantLégal!: AggregateType<ReprésentantLégalAggregate>;
  get représentantLégal() {
    return this.#représentantLégal;
  }

  #fournisseur!: AggregateType<FournisseurAggregate>;
  get fournisseur() {
    return this.#fournisseur;
  }

  #délai!: AggregateType<DélaiAggregate>;
  get délai() {
    return this.#délai;
  }

  #installation!: AggregateType<InstallationAggregate>;
  get installation() {
    return this.#installation;
  }

  #raccordement!: AggregateType<RaccordementAggregate>;
  get raccordement() {
    return this.#raccordement;
  }

  #garantiesFinancières!: AggregateType<GarantiesFinancièresAggregate>;
  get garantiesFinancières() {
    return this.#garantiesFinancières;
  }

  #natureDeLExploitation!: AggregateType<NatureDeLExploitationAggregate>;
  get natureDeLExploitation() {
    return this.#natureDeLExploitation;
  }

  async init() {
    this.#abandon = await this.loadAggregate(
      AbandonAggregate,
      `abandon|${this.projet.identifiantProjet.formatter()}`,
    );
    await this.#abandon.init();

    this.#achèvement = await this.loadAggregate(
      AchèvementAggregate,
      `achevement|${this.projet.identifiantProjet.formatter()}`,
    );
    await this.#achèvement.init();

    this.#producteur = await this.loadAggregate(
      ProducteurAggregate,
      `producteur|${this.projet.identifiantProjet.formatter()}`,
    );
    await this.#producteur.init();

    this.#puissance = await this.loadAggregate(
      PuissanceAggregate,
      `puissance|${this.projet.identifiantProjet.formatter()}`,
    );

    this.#actionnaire = await this.loadAggregate(
      ActionnaireAggregate,
      `actionnaire|${this.projet.identifiantProjet.formatter()}`,
    );

    this.#représentantLégal = await this.loadAggregate(
      ReprésentantLégalAggregate,
      `représentant-légal|${this.projet.identifiantProjet.formatter()}`,
    );
    await this.#représentantLégal.init();

    this.#fournisseur = await this.loadAggregate(
      FournisseurAggregate,
      `fournisseur|${this.projet.identifiantProjet.formatter()}`,
    );

    this.#raccordement = await this.loadAggregate(
      RaccordementAggregate,
      `raccordement|${this.projet.identifiantProjet.formatter()}`,
    );
    await this.#raccordement.init();

    this.#garantiesFinancières = await this.loadAggregate(
      GarantiesFinancièresAggregate,
      `garanties-financieres|${this.projet.identifiantProjet.formatter()}`,
    );
    await this.#garantiesFinancières.init();

    this.#délai = await this.loadAggregate(
      DélaiAggregate,
      `délai|${this.projet.identifiantProjet.formatter()}`,
    );

    this.#installation = await this.loadAggregate(
      InstallationAggregate,
      `installation|${this.projet.identifiantProjet.formatter()}`,
    );

    this.#natureDeLExploitation = await this.loadAggregate(
      NatureDeLExploitationAggregate,
      `nature-de-l-exploitation|${this.projet.identifiantProjet.formatter()}`,
    );

    this.#powerPurchaseAgreement = await this.loadAggregate(
      PowerPurchaseAgreementAggregate,
      `power-purchase-agreement|${this.projet.identifiantProjet.formatter()}`,
    );
  }

  async loadTâchePlanifiée(typeTâchePlanifiée: string) {
    return this.loadAggregate(
      TâchePlanifiéeAggregate,
      `tâche-planifiée|${typeTâchePlanifiée}#${this.projet.identifiantProjet.formatter()}`,
    );
  }

  async loadTâche(typeTâche: string) {
    return this.loadAggregate(
      TâcheAggregate,
      `tâche|${typeTâche}#${this.projet.identifiantProjet.formatter()}`,
    );
  }

  async notifier({ attestation: { format }, notifiéLe, notifiéPar }: NotifierOptions) {
    this.vérifierQueLeLauréatPeutÊtreNotifié();

    const { nomProjet, localité } = this.projet.candidature;
    const event: LauréatNotifiéEvent = {
      type: 'LauréatNotifié-V2',
      payload: {
        identifiantProjet: this.projet.identifiantProjet.formatter(),
        notifiéLe: notifiéLe.formatter(),
        notifiéPar: notifiéPar.formatter(),
        attestation: {
          format,
        },
        nomProjet,
        localité: localité.formatter(),
        coordonnées: this.projet.candidature.dépôt.coordonnées?.formatterDecimal(),
      },
    };

    await this.publish(event);

    const champsSupplémentaire = this.parent.cahierDesChargesActuel.getChampsSupplémentaires();

    await this.producteur.importer({
      identifiantProjet: this.projet.identifiantProjet,
      dateImport: notifiéLe,
      identifiantUtilisateur: notifiéPar,
      producteur: this.projet.candidature.nomCandidat,
      numéroIdentification: this.projet.candidature.dépôt.numéroIdentification,
    });

    await this.actionnaire.importer({
      importéLe: notifiéLe,
      actionnaire: this.projet.candidature.sociétéMère,
    });

    await this.représentantLégal.importer({
      importéLe: notifiéLe,
      nomReprésentantLégal: this.projet.candidature.nomReprésentantLégal,
      importéPar: notifiéPar,
    });

    await this.fournisseur.importer({
      évaluationCarboneSimplifiée: this.projet.candidature.evaluationCarboneSimplifiée,
      fournisseurs: this.projet.candidature.fournisseurs,
      importéLe: notifiéLe,
      identifiantUtilisateur: notifiéPar,
    });

    // champs mixte, dont une valeur dépend de l'appel d'offres
    await this.puissance.importer({
      importéeLe: notifiéLe,
      puissance: this.projet.candidature.puissance,
      puissanceDeSite:
        champsSupplémentaire?.puissanceDeSite && this.projet.candidature.dépôt.puissanceDeSite
          ? this.projet.candidature.dépôt.puissanceDeSite
          : undefined,
    });

    // Champs supplémentaires, dont l'import dépend de l'appel d'offres
    if (
      champsSupplémentaire.installateur ||
      champsSupplémentaire.typologieInstallation ||
      champsSupplémentaire.dispositifDeStockage
    ) {
      await this.installation.importer({
        installateur: this.projet.candidature.installateur ?? '',
        typologieInstallation: this.projet.candidature.dépôt.typologieInstallation,
        dispositifDeStockage: this.projet.candidature.dépôt.dispositifDeStockage,
        importéLe: notifiéLe,
        importéPar: notifiéPar,
      });
    }

    if (
      champsSupplémentaire?.natureDeLExploitation &&
      this.projet.candidature.natureDeLExploitation
    ) {
      await this.natureDeLExploitation.importer({
        typeNatureDeLExploitation:
          this.projet.candidature.natureDeLExploitation.typeNatureDeLExploitation,
        tauxPrévisionnelACI: this.projet.candidature.natureDeLExploitation.tauxPrévisionnelACI,
        tauxPrévisionnelACC: this.projet.candidature.natureDeLExploitation.tauxPrévisionnelACC,
        importéeLe: notifiéLe,
        importéePar: notifiéPar,
      });
    }

    await this.achèvement.calculerDateAchèvementPrévisionnel({ type: 'notification' });

    if (
      this.projet.candidature.statut.estClassé() &&
      this.projet.candidature.garantiesFinancières
    ) {
      await this.garantiesFinancières.importer({
        garantiesFinancières: GarantiesFinancières.convertirEnValueType({
          type: this.projet.candidature.garantiesFinancières.type.type,
          dateÉchéance: this.projet.candidature.garantiesFinancières.estAvecDateÉchéance()
            ? this.projet.candidature.garantiesFinancières.dateÉchéance.formatter()
            : undefined,
          constitution: this.projet.candidature.garantiesFinancières.constitution
            ? {
                attestation: this.projet.candidature.garantiesFinancières.constitution.attestation,
                date: this.projet.candidature.garantiesFinancières.constitution.date.formatter(),
              }
            : undefined,
        }),
        importéLe: notifiéLe,
      });
    }
  }

  async modifierStatut({ modifiéLe, modifiéPar, statut }: ModifierStatutLauréatOptions) {
    this.vérifierQueLeLauréatExiste();

    if (this.#statut.estÉgaleÀ(statut)) {
      throw new AucuneModificationApportéeError();
    }

    const event: StatutLauréatModifiéEvent = {
      type: 'StatutLauréatModifié-V1',
      payload: {
        identifiantProjet: this.projet.identifiantProjet.formatter(),
        modifiéLe: modifiéLe.formatter(),
        modifiéPar: modifiéPar.formatter(),
        statut: statut.formatter(),
      },
    };

    await this.publish(event);
  }

  async modifierSiteDeProduction({
    modifiéLe,
    modifiéPar,
    localité,
    coordonnées,
    raison,
    pièceJustificative,
  }: ModifierSiteDeProductionOptions) {
    this.vérifierQueLeLauréatExiste();
    if (
      this.#localité?.estÉgaleÀ(localité) &&
      (this.#coordonnées === undefined
        ? coordonnées === undefined
        : coordonnées !== undefined && this.#coordonnées.estÉgaleÀ(coordonnées))
    ) {
      throw new AucuneModificationApportéeError();
    }

    const event: SiteDeProductionModifiéEvent = {
      type: 'SiteDeProductionModifié-V1',
      payload: {
        identifiantProjet: this.projet.identifiantProjet.formatter(),
        modifiéLe: modifiéLe.formatter(),
        modifiéPar: modifiéPar.formatter(),
        localité: localité.formatter(),
        coordonnées: coordonnées?.formatterDecimal(),
        pièceJustificative,
        ...(raison ? { raison } : {}),
      },
    };

    await this.publish(event);
  }

  async modifierNomProjet({
    modifiéLe,
    modifiéPar,
    nomProjet,
    raison,
    pièceJustificative,
  }: ModifierNomProjetOptions) {
    this.vérifierQueLeLauréatExiste();

    if (!this.#nomProjet) {
      throw new LauréatSansNomProjetError();
    }

    if (this.#nomProjet === nomProjet) {
      throw new AucuneModificationApportéeError();
    }
    const event: NomProjetModifiéEvent = {
      type: 'NomProjetModifié-V1',
      payload: {
        identifiantProjet: this.projet.identifiantProjet.formatter(),
        modifiéLe: modifiéLe.formatter(),
        modifiéPar: modifiéPar.formatter(),
        ancienNomProjet: this.#nomProjet,
        nomProjet,
        raison,
        pièceJustificative,
      },
    };

    await this.publish(event);
  }

  async enregistrerChangementNomProjet({
    enregistréLe,
    enregistréPar,
    nomProjet,
    raison,
    pièceJustificative,
  }: EnregistrerChangementNomProjetOptions) {
    this.vérifierQueLeChangementEstPossible('information-enregistrée', 'nomProjet');

    if (!this.#nomProjet) {
      throw new LauréatSansNomProjetError();
    }

    if (this.#nomProjet === nomProjet) {
      throw new AucuneModificationApportéeError();
    }

    const event: ChangementNomProjetEnregistréEvent = {
      type: 'ChangementNomProjetEnregistré-V1',
      payload: {
        identifiantProjet: this.projet.identifiantProjet.formatter(),
        enregistréLe: enregistréLe.formatter(),
        enregistréPar: enregistréPar.formatter(),
        nomProjet,
        ancienNomProjet: this.#nomProjet,
        raison,
        pièceJustificative,
      },
    };

    await this.publish(event);
  }

  async choisirCahierDesCharges({
    identifiantProjet,
    modifiéLe,
    modifiéPar,
    cahierDesCharges,
  }: ChoisirCahierDesChargesOptions) {
    this.vérifierQueLeLauréatExiste();
    this.vérifierNiAbandonnéNiEnCoursAbandon();
    this.vérifierNonAchevé();
    if (this.#référenceCahierDesCharges.estÉgaleÀ(cahierDesCharges)) {
      throw new AucuneModificationApportéeError();
    }

    if (
      cahierDesCharges.type === 'modifié' &&
      !this.projet.période.cahiersDesChargesModifiésDisponibles.find((cdc) =>
        AppelOffre.RéférenceCahierDesCharges.bind(cdc).estÉgaleÀ(cahierDesCharges),
      )
    ) {
      throw new CahierDesChargesIndisponibleError();
    }

    if (cahierDesCharges.estInitial() && !this.projet.appelOffre.doitPouvoirChoisirCDCInitial) {
      throw new RetourAuCahierDesChargesInitialImpossibleError();
    }

    const cdcAvantChoix = {
      référence: this.référenceCahierDesCharges,
      délaiApplicable:
        this.projet.cahierDesChargesActuel.cahierDesChargesModificatif?.délaiApplicable,
    };

    const event: CahierDesChargesChoisiEvent = {
      type: 'CahierDesChargesChoisi-V1',
      payload: {
        identifiantProjet: identifiantProjet.formatter(),
        modifiéLe: modifiéLe.formatter(),
        modifiéPar: modifiéPar.formatter(),
        cahierDesCharges: cahierDesCharges.formatter(),
      },
    };

    await this.publish(event);

    if (cdcAvantChoix.délaiApplicable) {
      const { délaiEnMois, intervaleDateMiseEnService } = cdcAvantChoix.délaiApplicable;

      if (this.raccordement.aUneDateDeMiseEnServiceDansIntervalle(intervaleDateMiseEnService)) {
        return this.achèvement.calculerDateAchèvementPrévisionnel({
          type: 'retrait-délai-cdc-30_08_2022',
          nombreDeMois: délaiEnMois,
        });
      }
    }

    const cdcChoisi = {
      référence: cahierDesCharges,
      délaiApplicable:
        this.projet.cahierDesChargesActuel.cahierDesChargesModificatif?.délaiApplicable,
    };

    if (cdcChoisi.délaiApplicable) {
      const { délaiEnMois, intervaleDateMiseEnService } = cdcChoisi.délaiApplicable;

      if (this.raccordement.aUneDateDeMiseEnServiceDansIntervalle(intervaleDateMiseEnService)) {
        return await this.achèvement.calculerDateAchèvementPrévisionnel({
          type: 'ajout-délai-cdc-30_08_2022',
          nombreDeMois: délaiEnMois,
        });
      }
    }
  }

  private vérifierQueLeLauréatPeutÊtreNotifié() {
    if (this.#notifiéLe) {
      throw new LauréatDéjàNotifiéError();
    }
  }

  vérifierQueLeLauréatExiste() {
    if (!this.exists) {
      throw new LauréatNonTrouvéError();
    }
  }

  vérifierNonAbandonné() {
    if (this.statut.estAbandonné()) {
      throw new ChangementImpossibleCarProjetAbandonnéError();
    }
  }

  vérifierPasEnCoursAbandon() {
    if (this.abandon.statut.estEnCours()) {
      throw new ProjetAvecDemandeAbandonEnCoursError();
    }
  }

  vérifierNiAbandonnéNiEnCoursAbandon() {
    this.vérifierNonAbandonné();
    this.vérifierPasEnCoursAbandon();
  }

  vérifierNonAchevé() {
    if (this.statut.estAchevé()) {
      throw new ChangementImpossibleCarProjetAchevéError();
    }
  }

  vérifierQueLeChangementEstPossible(
    typeChangement: 'information-enregistrée' | 'demande',
    domaine: AppelOffre.DomainesConcernésParMiseÀJour,
  ) {
    this.vérifierQueLeLauréatExiste();
    this.vérifierNiAbandonnéNiEnCoursAbandon();
    this.vérifierNonAchevé();
    this.projet.cahierDesChargesActuel.vérifierQueLeChangementEstPossible(typeChangement, domaine);
  }

  apply(event: LauréatEvent): void {
    match(event)
      .with({ type: 'LauréatNotifié-V1' }, (event) => this.applyLauréatNotifiéV1(event))
      .with({ type: 'NomEtLocalitéLauréatImportés-V1' }, (event) =>
        this.applyNomEtlocalitéLauréatImportés(event),
      )
      .with({ type: 'LauréatNotifié-V2' }, (event) => this.applyLauréatNotifié(event))
      .with({ type: 'SiteDeProductionModifié-V1' }, (event) =>
        this.applySitedeProductionModifié(event),
      )
      .with({ type: 'NomProjetModifié-V1' }, (event) => this.applyNomProjetModifié(event))
      .with({ type: 'ChangementNomProjetEnregistré-V1' }, (event) =>
        this.applyNomProjetModifié(event),
      )
      .with({ type: 'CahierDesChargesChoisi-V1' }, (event) =>
        this.applyCahierDesChargesChoisi(event),
      )
      .with({ type: 'StatutLauréatModifié-V1' }, (event) => this.applyStatutLauréatModifié(event))
      .exhaustive();
  }

  private applyLauréatNotifiéV1({ payload: { notifiéLe } }: LauréatNotifiéV1Event) {
    this.#estNotifié = true;
    this.#notifiéLe = DateTime.convertirEnValueType(notifiéLe);
  }

  private applyNomEtlocalitéLauréatImportés({
    payload: { localité, nomProjet },
  }: NomEtLocalitéLauréatImportésEvent) {
    this.#nomProjet = nomProjet;
    this.#localité = Candidature.Localité.bind(localité);
  }

  private applyLauréatNotifié({
    payload: { notifiéLe, localité, coordonnées, nomProjet },
  }: LauréatNotifiéEvent) {
    this.#estNotifié = true;
    this.#notifiéLe = DateTime.convertirEnValueType(notifiéLe);
    this.#nomProjet = nomProjet;
    this.#localité = Candidature.Localité.bind(localité);
    this.#coordonnées = coordonnées ? Candidature.Coordonnées.bind(coordonnées) : undefined;
  }

  private applySitedeProductionModifié({
    payload: { localité, coordonnées },
  }: SiteDeProductionModifiéEvent) {
    this.#localité = Candidature.Localité.bind(localité);
    this.#coordonnées = coordonnées ? Candidature.Coordonnées.bind(coordonnées) : undefined;
  }

  private applyNomProjetModifié({
    payload: { nomProjet },
  }: NomProjetModifiéEvent | ChangementNomProjetEnregistréEvent) {
    this.#nomProjet = nomProjet;
  }

  private applyCahierDesChargesChoisi({
    payload: { cahierDesCharges },
  }: CahierDesChargesChoisiEvent) {
    this.#référenceCahierDesCharges =
      AppelOffre.RéférenceCahierDesCharges.convertirEnValueType(cahierDesCharges);
  }

  private applyStatutLauréatModifié({ payload: { statut } }: StatutLauréatModifiéEvent) {
    this.#statut = StatutLauréat.bind({ statut });
  }
}
