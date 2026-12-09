import type { Entity } from '@potentiel-domain/entity';

import type { DateParutionCahierDesChargesModifié } from './référenceCahierDesCharges.valueType.js';

type AppelOffreTypes =
  | 'autoconso'
  | 'batiment'
  | 'eolien'
  | 'innovation'
  | 'neutre'
  | 'sol'
  | 'zni'
  | 'autre'
  | 'simplifié';

export type Ratios = {
  min: number;
  max: number;
};

const emailsDGEC = [
  'aoeolien@developpement-durable.gouv.fr',
  'aopv.dgec@developpement-durable.gouv.fr',
] as const;
type EmailDGEC = (typeof emailsDGEC)[number];

// Evaluation Carbone Simplifiée et prix

/**
 * Le lauréat doit s'engager sur une valeur ECS cible ou plafond selon son appel d'offres
 */
type ParagrapheEvaluationCarboneSimplifiée =
  | { affichageParagrapheECS: true; typeEngagementECS: 'cible' | 'plafond' }
  | { affichageParagrapheECS: false; typeEngagementECS?: undefined };

type Addendums = {
  addendums?: {
    /**
     * Permet un ajout personalisé dans le paragraphe Prix.
     */
    paragraphePrix?: string;
    /**
     * Permet un ajout personalisé dans le paragraphe Évaluation Carbone.
     * nécessite que affichageParagrapheECS soit true dans l'appel d'offre
     */
    paragrapheECS?: string;
  };
};

// Type des Garanties Financières
export const typesGarantiesFinancières = [
  'consignation',
  'avec-date-échéance',
  'six-mois-après-achèvement',
  'type-inconnu',
  'exemption',
] as const;

export type TypeGarantiesFinancières = (typeof typesGarantiesFinancières)[number];

// GF AO
type GarantiesFinancièresAppelOffre = {
  typeGarantiesFinancièresDisponibles: Array<TypeGarantiesFinancières>;
  renvoiRetraitDesignationGarantieFinancieres: string;
  renvoiSoumisAuxGarantiesFinancieres?: string;
  délaiÉchéanceGarantieBancaireEnMois?: number;
} & (
  | GarantiesFinancièresFamille
  | {
      soumisAuxGarantiesFinancieres?: undefined;
    }
);

// Demandes
type Changement =
  | {
      informationEnregistrée?: undefined;
      demande?: undefined;
    }
  | {
      informationEnregistrée?: boolean;
      demande?: boolean;
    };

type DemandeAvecAutoritéCompétente =
  | {
      informationEnregistrée?: undefined;
      demande?: undefined;
      autoritéCompétente?: undefined;
    }
  | {
      informationEnregistrée?: undefined;
      demande: true;
      autoritéCompétente: AutoritéCompétente;
    };

type ChangementActionnaire = Changement & {
  informationEnregistréeEstSoumiseÀConditions?: true;
};

type RatiosChangementPuissance =
  | { changementByTechnologie?: undefined; ratios: Ratios }
  | { changementByTechnologie: true; ratios: Record<Technologie, Ratios> };

type ChangementPuissance =
  | {
      demande?: undefined;
      informationEnregistrée?: undefined;
      paragrapheAlerte?: undefined;
    }
  | ({
      demande: true;
      informationEnregistrée: true;
      paragrapheAlerte?: string;
    } & RatiosChangementPuissance);

export type RègleInstructionAutomatique = 'accord' | 'rejet';

type ChangementReprésentantLégal =
  | {
      informationEnregistrée?: undefined;
      demande?: undefined;
      instructionAutomatique?: undefined;
    }
  | {
      informationEnregistrée: true;
      demande?: undefined;
      instructionAutomatique?: undefined;
    }
  | {
      informationEnregistrée?: undefined;
      demande: true;
      instructionAutomatique: RègleInstructionAutomatique;
    };

type MotifDemandeDélai = 'prolongation-délai-achèvement' | 'prolongation-phase-essai';
type DemandeDélai =
  | {
      demande?: undefined;
      motifs?: undefined;
      informationEnregistrée?: undefined;
      instructionAutomatique?: undefined;
    }
  | {
      demande: true;
      informationEnregistrée?: undefined;
      instructionAutomatique?: undefined;
      motifs: Record<MotifDemandeDélai, { autoritéCompétente: AutoritéCompétente } | undefined>;
    };

type RèglesMiseÀJourPorteurAvecInstruction = {
  actionnaire: ChangementActionnaire;
  délai: DemandeDélai;
  puissance: ChangementPuissance;
  représentantLégal: ChangementReprésentantLégal;
  recours: DemandeAvecAutoritéCompétente;
  abandon: DemandeAvecAutoritéCompétente;
};

export type RèglesMiseÀJourPorteur = RèglesMiseÀJourPorteurAvecInstruction & {
  fournisseur: Changement;
  producteur: Changement;
  natureDeLExploitation: Changement;
  installateur: Changement;
  nomProjet: Changement;
  siteDeProduction: Changement;
  dispositifDeStockage: Changement;
  typologieInstallation: Changement;
};

export type DomainesConcernésParMiseÀJour = keyof RèglesMiseÀJourPorteur;

export const domainesAvecInformationEnregistrée = [
  'actionnaire',
  'puissance',
  'représentantLégal',
  'fournisseur',
  'producteur',
  'natureDeLExploitation',
  'installateur',
  'nomProjet',
  'dispositifDeStockage',
] as const;

export type DomainesConcernésParMiseÀJourAvecInstruction =
  keyof RèglesMiseÀJourPorteurAvecInstruction;

type Modification = boolean | undefined;

/**
 * "indisponible" indique que les projets de la période ne peuvent pas faire l'objet de mise à jour par le porteur dans Potentiel sans choisir un CDC modificatif.
 **/
export type RèglesMiseÀJour = {
  changement: RèglesMiseÀJourPorteur | 'indisponible';
  modification: Record<DomainesConcernésParMiseÀJour, Modification>;
};

// Courriers
export type DomainesCourriersRéponse =
  | 'abandon'
  | 'actionnaire'
  | 'puissance'
  | 'délaiAchèvement'
  | 'délaiPhaseEssai';
export type DonnéesCourriersRéponse = {
  référenceParagraphe: string;
  dispositions: string;
};
export type DonnéesCourriersRéponseParDomaine = Record<
  | 'texteEngagementRéalisationEtModalitésAbandon'
  | 'texteChangementDActionnariat'
  | 'texteChangementDePuissance'
  | 'texteDélaiDAchèvement'
  | 'texteDélaiPhaseEssai',
  DonnéesCourriersRéponse
>;

export type DélaiApplicable = {
  délaiEnMois: number;
  intervaleDateMiseEnService: { min: string; max: string };
};

export type CahierDesChargesModifié = {
  type: 'modifié';
  paruLe: DateParutionCahierDesChargesModifié;
  alternatif?: true;
  numéroGestionnaireRequis?: true;
  donnéesCourriersRéponse?: Partial<DonnéesCourriersRéponseParDomaine>;
  délaiApplicable?: DélaiApplicable;
  délaiAnnulationAbandon?: Date;
  miseÀJour?: {
    changement?: Partial<RèglesMiseÀJourPorteur>;
    modification?: Partial<Record<DomainesConcernésParMiseÀJour, Modification>>;
  };
  champsSupplémentaires?: ChampsSupplémentairesCandidature;
};

// Technologies
export const technologies = ['pv', 'eolien', 'hydroélectrique'] as const;
export type Technologie = (typeof technologies)[number];

export const cycles = ['CRE4', 'PPE2'] as const;
export type Cycle = (typeof cycles)[number];

export type UnitéPuissance = 'MW' | 'MWc';

export type AutoritéCompétente = 'dreal' | 'dgec';

type TechnologieAppelOffre =
  | {
      technologie: Technologie;
      multiplesTechnologies?: undefined;
      /**
       * L'unité de puissance par défaut pour l'appel d'offre.
       * Cette valeur peut-être surchargée dans la période car dans certains cas, l'unité MW a été utilisée au lieu de MWc
       **/
      unitePuissance: UnitéPuissance;
      délaiRéalisationEnMois: number;
    }
  | {
      technologie?: undefined;
      multiplesTechnologies: true;
      /**
       * L'unité de puissance par défaut pour l'appel d'offre, en fonction de la technologie
       * Cette valeur peut-être surchargée dans la période car dans certains cas, l'unité MW a été utilisée au lieu de MWc
       **/
      unitePuissance: Record<Technologie, UnitéPuissance>;
      délaiRéalisationEnMois: Record<Technologie, number>;
    };

// Famille
export type GarantiesFinancièresFamille =
  | {
      soumisAuxGarantiesFinancieres: 'après candidature';
      garantieFinanciereEnMois: number;
    }
  | {
      soumisAuxGarantiesFinancieres: 'à la candidature' | 'non soumis';
    };

export type Famille = {
  id: string;
  title: string;
  puissanceMax?: number;
  garantiesFinancières?: GarantiesFinancièresFamille;
};

export type Validateur = {
  nomComplet: string;
  fonction: string;
};

/** Représente une période notifiée via Potentiel */
export type NotifiedPeriode = {
  type?: undefined;
} & CertificateTemplateProps;

/** Représente une période notifiée hors Potentiel */
type LegacyPeriode = {
  type: 'legacy';
  certificateTemplate?: undefined;
};

type CertificateTemplateProps =
  | {
      certificateTemplate: 'cre4.v0' | 'cre4.v1' | 'ppe2.v1';
    }
  | {
      certificateTemplate: 'ppe2.v2';
      logo: 'MEFSIN' | 'MCE' | 'Gouvernement';
    };

export type CertificateTemplate = CertificateTemplateProps['certificateTemplate'];

/**
 * Ces champs ne sont pas actifs pour tous les AOs/Périodes.
 * Pour les AOs qui les activent, ils peuvent être requis ou optionnels
 * Ils peuvent faire l'objet d'un "cycle de vie" dans lauréat (modification admin, changement PP...)
 **/
export type ChampCandidature =
  | 'puissanceALaPointe'
  /**
   * Active la possibilité pour le porteur de choisir ou non d'avoir un tarif indexé sur l'inflation.
   * Cette information est utilisée par le Cocontractant.
   */
  | 'coefficientKChoisi'
  /**
   * puissance du projet (P) + autres installations sur le même site d'implantation (Q)
   * puissance de site = P + Q
   */
  | 'puissanceDeSite'
  | 'autorisation'
  | 'installateur'
  | 'dispositifDeStockage'
  | 'natureDeLExploitation'
  | 'typologieInstallation'
  // CRE4 ZNI
  | 'territoireProjet';

type TypeChampSupplémentaire =
  | { type: 'requis' }
  | { type: 'optionnel' }
  | { type: 'défaut'; valeur: boolean };

export type ChampsSupplémentairesCandidature = Partial<
  Record<ChampCandidature, TypeChampSupplémentaire>
>;

export type Nombres = 1 | 2 | 3 | 4;
export type DélaiDCR = {
  /** Auprès du GRD, en mois */
  grd: Nombres;
  /** Dans Potentiel, en mois. Omis si non requis par le CDC. */
  potentiel?: Nombres;
};

export type Periode = {
  id: string;
  title: string;
  /** Surcharge l'unité de puissance par défaut définie dans l'AO, même si elle est définie par technologie */
  puissanceAppelée: number;
  unitéPuissance?: UnitéPuissance;
  donnéesCourriersRéponse?: Partial<DonnéesCourriersRéponseParDomaine>;
  /**
   * Permet de modifier le paragraphe engagement IPFPGPFC, configuré dans l'AO
   * IPFPGPFC = Investissement Participatif/ Financement Partagé / Gouvernance Partagée / Finacement Collectif
   **/
  paragrapheEngagementIPFPGPFC?: string;
  cahierDesCharges: { référence: string };
  délaiDCR?: DélaiDCR;
  cahiersDesChargesModifiésDisponibles: ReadonlyArray<CahierDesChargesModifié>;
  abandonAvecRecandidature?: true;
  familles: Array<Famille>;
  miseÀJour?: {
    changement?: Partial<RèglesMiseÀJourPorteur> | 'indisponible';
    modification?: Partial<Record<DomainesConcernésParMiseÀJour, Modification>>;
  };
  champsSupplémentaires?: ChampsSupplémentairesCandidature;
  typeImport: 'démarche-numérique' | 'csv';
  /** Partie du volume total de puissance appelé spécifiquement allouée aux faibles puissance */
  volumeRéservé?: {
    puissanceMax: number;
  };
} & (NotifiedPeriode | LegacyPeriode) &
  Addendums;

// Territoire
export const territoires = [
  'Corse',
  'Guadeloupe',
  'Guyane',
  'La Réunion',
  'Mayotte',
  'Martinique',
] as const;
export type Territoire = (typeof territoires)[number];

// Appel Offre Read Model
export type AppelOffreReadModel = {
  id: string;
  typeAppelOffre: AppelOffreTypes;
  cycleAppelOffre: Cycle;
  title: string;
  shortTitle: string;
  launchDate: string;
  cahiersDesChargesUrl: string;
  delaiRealisationTexte: string;
  activerRappelsEchéanceAchèvement?: true;
  paragraphePrixReference: string;
  paragrapheDelaiDerogatoire: string;
  paragrapheAttestationConformite: string;
  paragrapheEngagementIPFPGPFC: string;
  afficherParagrapheInstallationMiseEnServiceModification: boolean;
  renvoiModification: string;
  renvoiDemandeCompleteRaccordement: string;
  renvoiEngagementIPFPGPFC: string;
  paragrapheClauseCompetitivite: string;
  tarifOuPrimeRetenue: string;
  tarifOuPrimeRetenueAlt: string;
  afficherValeurEvaluationCarbone: boolean;
  afficherPhraseRegionImplantation: boolean;
  afficherParagrapheAutorisationUrbanisme?: true;
  dossierSuiviPar: EmailDGEC;
  periodes: Periode[];
  dépôtDCRPossibleSeulementAprèsDésignation?: true;
  donnéesCourriersRéponse: Partial<DonnéesCourriersRéponseParDomaine>;
  doitPouvoirChoisirCDCInitial?: true;
  délaiDCR: DélaiDCR;
  miseÀJour: RèglesMiseÀJour;
  champsSupplémentaires?: ChampsSupplémentairesCandidature;
  garantiesFinancières: GarantiesFinancièresAppelOffre;
  puissanceInitialeCandidatureEnKWc?: true;
} & TechnologieAppelOffre &
  Addendums &
  ParagrapheEvaluationCarboneSimplifiée;

export type AppelOffreEntity = Entity<'appel-offre', AppelOffreReadModel>;
