import { DateTime, Email } from '@potentiel-domain/common';
import { mapToPlainObject, type PlainType, type ReadonlyValueType } from '@potentiel-domain/core';

import { TypeDeNatureDeLExploitation } from '#candidature';
import { Lauréat } from '../index.js';
import { Fournisseur } from '../lauréat/fournisseur/index.js';
import { GarantiesFinancières, Producteur } from '../lauréat/index.js';
import { dépôtSchema } from './dépôt.schema.js';
import {
  Coordonnées,
  HistoriqueAbandon,
  Localité,
  RaccordementDépôt,
  TypeActionnariat,
  TypeAutorisation,
  type TypeGarantiesFinancières,
  TypeTechnologie,
  TypologieInstallation,
} from './index.js';

export type RawType = {
  nomProjet: string;
  nomCandidat: string;
  emailContact: Email.RawType;
  sociétéMère: string;
  nomReprésentantLégal: string;
  prixReference: number;
  localité: Localité.RawType;
  coordonnées: Coordonnées.RawType | undefined;
  historiqueAbandon: HistoriqueAbandon.RawType;
  puissance: number;
  puissanceALaPointe: boolean;
  puissanceDeSite: number | undefined;
  puissanceDuProjetInitial: number | undefined;
  coefficientKChoisi: boolean | undefined;
  evaluationCarboneSimplifiée: number;
  technologie: TypeTechnologie.RawType;
  actionnariat: TypeActionnariat.RawType | undefined;
  typeGarantiesFinancières: TypeGarantiesFinancières.RawType | undefined;
  dateÉchéanceGf: DateTime.RawType | undefined;
  attestationConstitutionGf: { format: string } | undefined;
  dateConstitutionGf: DateTime.RawType | undefined;
  territoireProjet?: string;
  fournisseurs: Array<Fournisseur.RawType>;
  typologieInstallation: Array<TypologieInstallation.RawType>;
  obligationDeSolarisation: boolean | undefined;
  autorisation:
    | { numéro: string; date: DateTime.RawType; type: TypeAutorisation.RawType }
    | undefined;
  installateur: string | undefined;
  dispositifDeStockage: Lauréat.Installation.DispositifDeStockage.RawType | undefined;
  natureDeLExploitation:
    | {
        typeNatureDeLExploitation: TypeDeNatureDeLExploitation.RawType;
        tauxPrévisionnelACI?: number;
        tauxPrévisionnelACC?: number;
      }
    | undefined;
  raccordements: Array<RaccordementDépôt.RawType> | undefined;
  numéroIdentification: Producteur.NuméroIdentification.RawType | undefined;
};

export type ValueType = ReadonlyValueType<{
  nomProjet: string;
  nomCandidat: string;
  emailContact: Email.ValueType;
  sociétéMère: string;
  nomReprésentantLégal: string;
  prixReference: number;
  localité: Localité.ValueType;
  coordonnées: Coordonnées.ValueType | undefined;
  historiqueAbandon: HistoriqueAbandon.ValueType;
  puissance: number;
  puissanceALaPointe: boolean;
  puissanceDeSite: number | undefined;
  puissanceDuProjetInitial: number | undefined;
  coefficientKChoisi: boolean | undefined;
  evaluationCarboneSimplifiée: number;
  technologie: TypeTechnologie.ValueType;
  actionnariat: TypeActionnariat.ValueType | undefined;
  garantiesFinancières?: GarantiesFinancières.GarantiesFinancières.ValueType;
  territoireProjet?: string;
  fournisseurs: Array<Fournisseur.ValueType>;
  typologieInstallation: Array<TypologieInstallation.ValueType>;
  obligationDeSolarisation: boolean | undefined;
  autorisation:
    | { numéro: string; date: DateTime.ValueType; type: TypeAutorisation.ValueType }
    | undefined;
  installateur: string | undefined;
  dispositifDeStockage: Lauréat.Installation.DispositifDeStockage.ValueType | undefined;
  natureDeLExploitation:
    | {
        typeNatureDeLExploitation: TypeDeNatureDeLExploitation.ValueType;
        tauxPrévisionnelACI?: number;
        tauxPrévisionnelACC?: number;
      }
    | undefined;
  raccordements: Array<RaccordementDépôt.ValueType> | undefined;
  numéroIdentification: Producteur.NuméroIdentification.ValueType | undefined;

  formatter(): RawType;
}>;

export const bind = (plain: PlainType<ValueType>): ValueType => ({
  nomProjet: plain.nomProjet,
  nomCandidat: plain.nomCandidat,
  nomReprésentantLégal: plain.nomReprésentantLégal,
  prixReference: plain.prixReference,
  evaluationCarboneSimplifiée: plain.evaluationCarboneSimplifiée,
  puissanceALaPointe: plain.puissanceALaPointe,
  puissance: plain.puissance,
  puissanceDuProjetInitial: plain.puissanceDuProjetInitial,
  sociétéMère: plain.sociétéMère,
  territoireProjet: plain.territoireProjet,
  coefficientKChoisi: plain.coefficientKChoisi,
  obligationDeSolarisation: plain.obligationDeSolarisation,

  emailContact: Email.bind(plain.emailContact),
  localité: Localité.bind(plain.localité),
  coordonnées: bindOptional(Coordonnées.bind, plain.coordonnées),
  historiqueAbandon: HistoriqueAbandon.bind(plain.historiqueAbandon),
  technologie: TypeTechnologie.bind(plain.technologie),

  actionnariat: bindOptional(TypeActionnariat.bind, plain.actionnariat),
  garantiesFinancières: plain.garantiesFinancières
    ? GarantiesFinancières.GarantiesFinancières.bind(plain.garantiesFinancières)
    : undefined,
  fournisseurs: plain.fournisseurs.map(Fournisseur.bind),
  puissanceDeSite: plain.puissanceDeSite,
  autorisation: plain.autorisation
    ? {
        date: DateTime.bind(plain.autorisation.date),
        numéro: plain.autorisation.numéro,
        type: TypeAutorisation.bind(plain.autorisation.type),
      }
    : undefined,
  typologieInstallation: plain.typologieInstallation.map(TypologieInstallation.bind),
  installateur: plain.installateur,
  dispositifDeStockage: bindOptional(
    Lauréat.Installation.DispositifDeStockage.bind,
    plain.dispositifDeStockage,
  ),
  natureDeLExploitation: plain.natureDeLExploitation
    ? {
        typeNatureDeLExploitation: TypeDeNatureDeLExploitation.bind(
          plain.natureDeLExploitation.typeNatureDeLExploitation,
        ),
        tauxPrévisionnelACI: plain.natureDeLExploitation.tauxPrévisionnelACI,
        tauxPrévisionnelACC: plain.natureDeLExploitation.tauxPrévisionnelACC,
      }
    : undefined,
  raccordements: plain.raccordements?.map(RaccordementDépôt.bind),
  numéroIdentification: bindOptional(
    Producteur.NuméroIdentification.bind,
    plain.numéroIdentification,
  ),

  estÉgaleÀ(valueType) {
    return (
      valueType.nomProjet === this.nomProjet &&
      valueType.nomCandidat === this.nomCandidat &&
      valueType.nomReprésentantLégal === this.nomReprésentantLégal &&
      valueType.prixReference === this.prixReference &&
      valueType.evaluationCarboneSimplifiée === this.evaluationCarboneSimplifiée &&
      valueType.puissanceALaPointe === this.puissanceALaPointe &&
      valueType.coefficientKChoisi === this.coefficientKChoisi &&
      valueType.puissanceDeSite === this.puissanceDeSite &&
      valueType.puissance === this.puissance &&
      valueType.puissanceDuProjetInitial === this.puissanceDuProjetInitial &&
      valueType.sociétéMère === this.sociétéMère &&
      valueType.territoireProjet === this.territoireProjet &&
      valueType.obligationDeSolarisation === this.obligationDeSolarisation &&
      valueType.autorisation?.numéro === this.autorisation?.numéro &&
      valueType.installateur === this.installateur &&
      areEqual(valueType.dispositifDeStockage, this.dispositifDeStockage) &&
      valueType.natureDeLExploitation?.tauxPrévisionnelACI ===
        this.natureDeLExploitation?.tauxPrévisionnelACI &&
      valueType.natureDeLExploitation?.tauxPrévisionnelACC ===
        this.natureDeLExploitation?.tauxPrévisionnelACC &&
      areEqual(valueType.autorisation?.date, this.autorisation?.date) &&
      areEqual(valueType.emailContact, this.emailContact) &&
      areEqual(valueType.localité, this.localité) &&
      areEqual(valueType.coordonnées, this.coordonnées) &&
      areEqual(valueType.historiqueAbandon, this.historiqueAbandon) &&
      areEqual(valueType.technologie, this.technologie) &&
      areEqual(valueType.actionnariat, this.actionnariat) &&
      areEqual(valueType.garantiesFinancières, this.garantiesFinancières) &&
      areEqualArrays(valueType.fournisseurs, this.fournisseurs) &&
      areEqualArrays(valueType.typologieInstallation, this.typologieInstallation) &&
      areEqual(
        valueType.natureDeLExploitation?.typeNatureDeLExploitation,
        this.natureDeLExploitation?.typeNatureDeLExploitation,
      ) &&
      areEqualArrays(valueType.raccordements, this.raccordements) &&
      areEqual(valueType.numéroIdentification, this.numéroIdentification)
    );
  },
  formatter() {
    return {
      nomCandidat: this.nomCandidat,
      nomProjet: this.nomProjet,
      nomReprésentantLégal: this.nomReprésentantLégal,
      prixReference: this.prixReference,
      evaluationCarboneSimplifiée: this.evaluationCarboneSimplifiée,
      puissanceALaPointe: this.puissanceALaPointe,
      puissance: this.puissance,
      puissanceDuProjetInitial: this.puissanceDuProjetInitial,
      sociétéMère: this.sociétéMère,
      territoireProjet: this.territoireProjet,
      coefficientKChoisi: this.coefficientKChoisi,
      puissanceDeSite: this.puissanceDeSite,
      obligationDeSolarisation: this.obligationDeSolarisation,
      emailContact: this.emailContact.formatter(),
      localité: this.localité.formatter(),
      coordonnées: this.coordonnées?.formatterDecimal(),
      historiqueAbandon: this.historiqueAbandon.formatter(),
      technologie: this.technologie.formatter(),
      actionnariat: this.actionnariat?.formatter(),
      typeGarantiesFinancières: this.garantiesFinancières?.type.formatter(),
      dateÉchéanceGf: this.garantiesFinancières?.estAvecDateÉchéance()
        ? this.garantiesFinancières.dateÉchéance.formatter()
        : undefined,
      attestationConstitutionGf: this.garantiesFinancières?.constitution
        ? { format: this.garantiesFinancières.constitution.attestation.format }
        : undefined,
      dateConstitutionGf: this.garantiesFinancières?.constitution?.date.formatter(),
      fournisseurs: this.fournisseurs.map((fournisseur) => fournisseur.formatter()),
      typologieInstallation: this.typologieInstallation.map((typologieInstallation) =>
        typologieInstallation.formatter(),
      ),
      autorisation: this.autorisation
        ? {
            date: this.autorisation.date.formatter(),
            numéro: this.autorisation.numéro,
            type: this.autorisation.type.formatter(),
          }
        : undefined,
      installateur: this.installateur,
      dispositifDeStockage: this.dispositifDeStockage?.formatter(),
      natureDeLExploitation: this.natureDeLExploitation
        ? {
            typeNatureDeLExploitation:
              this.natureDeLExploitation.typeNatureDeLExploitation.formatter(),
            tauxPrévisionnelACI: this.natureDeLExploitation.tauxPrévisionnelACI,
            tauxPrévisionnelACC: this.natureDeLExploitation.tauxPrévisionnelACC,
          }
        : undefined,
      raccordements: this.raccordements?.map((r) => r.formatter()),
      numéroIdentification: this.numéroIdentification
        ? this.numéroIdentification.formatter()
        : undefined,
    };
  },
});

export type DeepPartial<T> = T extends object ? { [P in keyof T]?: DeepPartial<T[P]> } : T;

export const validerEtConvertirEnValueType = (raw: DeepPartial<RawType>) => {
  const result = dépôtSchema.safeParse(raw);
  if (!result.success) {
    throw new AggregateError(
      result.error.issues.map(
        ({ path, message }) => new Error(`${path.join('.') || 'entrée'} : ${message}`),
      ),
      'Le dépôt est invalide',
    );
  }

  return bind({
    nomCandidat: result.data.nomCandidat,
    nomProjet: result.data.nomProjet,
    nomReprésentantLégal: result.data.nomReprésentantLégal,
    prixReference: result.data.prixReference,
    evaluationCarboneSimplifiée: result.data.evaluationCarboneSimplifiée,
    puissanceALaPointe: result.data.puissanceALaPointe,
    puissance: result.data.puissance,
    puissanceDuProjetInitial: result.data.puissanceDuProjetInitial,
    sociétéMère: result.data.sociétéMère,
    territoireProjet: result.data.territoireProjet,
    coefficientKChoisi: result.data.coefficientKChoisi,
    obligationDeSolarisation: result.data.obligationDeSolarisation,
    emailContact: Email.convertirEnValueType(result.data.emailContact),
    localité: Localité.bind(result.data.localité),
    coordonnées: bindOptional(Coordonnées.bind, result.data.coordonnées),
    historiqueAbandon: HistoriqueAbandon.convertirEnValueType(result.data.historiqueAbandon),
    technologie: TypeTechnologie.convertirEnValueType(result.data.technologie),
    actionnariat: bindOptional(TypeActionnariat.convertirEnValueType, result.data.actionnariat),
    garantiesFinancières: result.data.typeGarantiesFinancières
      ? mapToPlainObject(
          GarantiesFinancières.GarantiesFinancières.convertirEnValueType({
            type: result.data.typeGarantiesFinancières,
            dateÉchéance: result.data.dateÉchéanceGf,
            constitution: undefined,
          }),
        )
      : undefined,
    fournisseurs: result.data.fournisseurs?.map(Fournisseur.convertirEnValueType) ?? [],
    typologieInstallation: result.data.typologieInstallation.map(
      TypologieInstallation.convertirEnValueType,
    ),
    puissanceDeSite: result.data.puissanceDeSite,
    autorisation: result.data.autorisation
      ? mapToPlainObject({
          date: DateTime.convertirEnValueType(result.data.autorisation.date),
          numéro: result.data.autorisation.numéro,
          type: TypeAutorisation.convertirEnValueType(result.data.autorisation.type),
        })
      : undefined,
    installateur: result.data.installateur,

    dispositifDeStockage: bindOptional(
      Lauréat.Installation.DispositifDeStockage.convertirEnValueType,
      result.data.dispositifDeStockage,
    ),
    natureDeLExploitation: result.data.natureDeLExploitation
      ? mapToPlainObject({
          typeNatureDeLExploitation: TypeDeNatureDeLExploitation.convertirEnValueType(
            result.data.natureDeLExploitation.typeNatureDeLExploitation,
          ),
          tauxPrévisionnelACI: result.data.natureDeLExploitation.tauxPrévisionnelACI,
          tauxPrévisionnelACC: result.data.natureDeLExploitation.tauxPrévisionnelACC,
        })
      : undefined,
    raccordements: result.data.raccordements?.map((raccordement) =>
      mapToPlainObject({
        référence: Lauréat.Raccordement.RéférenceDossierRaccordement.convertirEnValueType(
          raccordement.référence,
        ),
        dateQualification: DateTime.convertirEnValueType(raccordement.dateQualification),
      }),
    ),
    numéroIdentification: bindOptional(
      Producteur.NuméroIdentification.bind,
      result.data.numéroIdentification,
    ),
  });
};

export type WithOptionalUndefined<T> = {
  [K in keyof T as undefined extends T[K] ? K : never]?: T[K];
} & {
  [K in keyof T as undefined extends T[K] ? never : K]: T[K];
};

/**
 * TODO : validerEtConvertirEnValueType devra à terme remplacer ce convertirEnValueType
 * afin de vérifier la validité des données avant de les convertir en ValueType.
 * Cela implique quelques adaptations sans les specs
 */
export const convertirEnValueType = (raw: WithOptionalUndefined<RawType>) =>
  bind({
    nomCandidat: raw.nomCandidat,
    nomProjet: raw.nomProjet,
    nomReprésentantLégal: raw.nomReprésentantLégal,
    prixReference: raw.prixReference,
    evaluationCarboneSimplifiée: raw.evaluationCarboneSimplifiée,
    puissanceALaPointe: raw.puissanceALaPointe,
    puissance: raw.puissance,
    puissanceDuProjetInitial: raw.puissanceDuProjetInitial,
    sociétéMère: raw.sociétéMère,
    territoireProjet: raw.territoireProjet,
    coefficientKChoisi: raw.coefficientKChoisi,
    obligationDeSolarisation: raw.obligationDeSolarisation,
    emailContact: Email.convertirEnValueType(raw.emailContact),
    localité: Localité.bind(raw.localité),
    coordonnées: bindOptional(Coordonnées.bind, raw.coordonnées),
    historiqueAbandon: HistoriqueAbandon.convertirEnValueType(raw.historiqueAbandon),
    technologie: TypeTechnologie.convertirEnValueType(raw.technologie),
    actionnariat: bindOptional(TypeActionnariat.convertirEnValueType, raw.actionnariat),
    garantiesFinancières: raw.typeGarantiesFinancières
      ? mapToPlainObject(
          GarantiesFinancières.GarantiesFinancières.convertirEnValueType({
            type: raw.typeGarantiesFinancières,
            dateÉchéance: raw.dateÉchéanceGf,
            constitution:
              raw.attestationConstitutionGf && raw.dateConstitutionGf
                ? {
                    attestation: raw.attestationConstitutionGf,
                    date: raw.dateConstitutionGf,
                  }
                : undefined,
          }),
        )
      : undefined,
    fournisseurs: raw.fournisseurs.map(Fournisseur.convertirEnValueType),
    typologieInstallation: raw.typologieInstallation.map(
      TypologieInstallation.convertirEnValueType,
    ),
    puissanceDeSite: raw.puissanceDeSite,
    autorisation: raw.autorisation
      ? mapToPlainObject({
          date: DateTime.convertirEnValueType(raw.autorisation.date),
          numéro: raw.autorisation.numéro,
          type: TypeAutorisation.convertirEnValueType(raw.autorisation.type),
        })
      : undefined,
    installateur: raw.installateur,

    dispositifDeStockage: bindOptional(
      Lauréat.Installation.DispositifDeStockage.convertirEnValueType,
      raw.dispositifDeStockage,
    ),
    natureDeLExploitation: raw.natureDeLExploitation
      ? mapToPlainObject({
          typeNatureDeLExploitation: TypeDeNatureDeLExploitation.convertirEnValueType(
            raw.natureDeLExploitation.typeNatureDeLExploitation,
          ),
          tauxPrévisionnelACI: raw.natureDeLExploitation.tauxPrévisionnelACI,
          tauxPrévisionnelACC: raw.natureDeLExploitation.tauxPrévisionnelACC,
        })
      : undefined,
    raccordements: raw.raccordements?.map((raccordement) =>
      mapToPlainObject({
        référence: Lauréat.Raccordement.RéférenceDossierRaccordement.convertirEnValueType(
          raccordement.référence,
        ),
        dateQualification: DateTime.convertirEnValueType(raccordement.dateQualification),
      }),
    ),
    numéroIdentification: bindOptional(
      Producteur.NuméroIdentification.bind,
      raw.numéroIdentification,
    ),
  });

const bindOptional = <TValue, TValueType>(
  bind: (plain: TValue) => TValueType,
  plain: TValue | undefined,
): TValueType | undefined => (plain ? bind(plain) : undefined);

const areEqual = <TValueType extends ReadonlyValueType<unknown>>(
  v1: TValueType | undefined,
  v2: TValueType | undefined,
) => (v1 === undefined ? v2 === undefined : v2 !== undefined && v1.estÉgaleÀ(v2));

const areEqualArrays = <TValueType extends ReadonlyValueType<unknown>>(
  v1: TValueType[] | undefined,
  v2: TValueType[] | undefined,
) =>
  v1 === undefined
    ? v2 === undefined
    : v2 !== undefined && v1.length === v2.length && !v1.find((v, i) => !v2[i].estÉgaleÀ(v));
