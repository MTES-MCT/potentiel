import type { DateTime } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import { Candidature, type IdentifiantProjet, type Lauréat } from '@potentiel-domain/projet';

import {
  type FieldToExempleMapper,
  mapBoolean,
  mapDateTime,
  mapNumber,
  mapOptionalBoolean,
  mapValueType,
} from '../helpers/mapToExemple.js';

export const dépôtExempleMap: FieldToExempleMapper<
  Omit<
    Candidature.Dépôt.RawType,
    | 'localité'
    | 'fournisseurs'
    | 'autorisation'
    | 'typologieInstallation'
    | 'attestationConstitutionGf'
    | 'dispositifDeStockage'
    | 'natureDeLExploitation'
    | 'puissanceDuProjetInitial'
    | 'raccordements'
  >
> = {
  typeGarantiesFinancières: [
    'type GF',
    mapValueType(Candidature.TypeGarantiesFinancières.convertirEnValueType),
  ],
  technologie: ['technologie', mapValueType(Candidature.TypeTechnologie.convertirEnValueType)],
  historiqueAbandon: [
    'historique abandon',
    mapValueType(Candidature.HistoriqueAbandon.convertirEnValueType),
  ],
  actionnariat: ['actionnariat', mapValueType(Candidature.TypeActionnariat.convertirEnValueType)],
  nomProjet: ['nom projet'],
  nomCandidat: ['nom candidat'],
  emailContact: ['email contact'],
  sociétéMère: ['société mère'],
  territoireProjet: ['territoire projet'],
  nomReprésentantLégal: ['nom représentant légal'],
  dateÉchéanceGf: ["date d'échéance", mapDateTime],
  dateConstitutionGf: ['date de constitution', mapDateTime],
  puissance: ['puissance', mapNumber],
  prixReference: ['prix reference', mapNumber],
  evaluationCarboneSimplifiée: ['évaluation carbone simplifiée', mapNumber],
  puissanceALaPointe: ['puissance à la pointe', mapBoolean],
  obligationDeSolarisation: ['obligation de solarisation', mapOptionalBoolean],
  coefficientKChoisi: ['coefficient K', mapOptionalBoolean],
  puissanceDeSite: ['puissance de site', mapNumber],
  installateur: ['installateur'],
};

export const instructionExempleMap: FieldToExempleMapper<Candidature.Instruction.RawType> = {
  statut: ['statut', mapValueType(Candidature.StatutCandidature.convertirEnValueType)],
  motifÉlimination: ["motif d'élimination", (val) => val],
  noteTotale: ['note totale', mapNumber],
  volumeRéservé: ['volume réservé', mapOptionalBoolean],
};

export const identifiantProjetExempleMap: FieldToExempleMapper<
  PlainType<IdentifiantProjet.ValueType>
> = {
  appelOffre: ["appel d'offres"],
  période: ['période'],
  famille: ['famille'],
  numéroCRE: ['numéro CRE'],
};

export const localitéExempleMap: FieldToExempleMapper<Candidature.Localité.RawType> = {
  adresse1: ['adresse 1'],
  adresse2: ['adresse 2'],
  codePostal: ['code postal'],
  commune: ['commune'],
  région: ['région'],
  département: ['département'],
};

export const numéroIdentificationExempleMap: FieldToExempleMapper<
  PlainType<{ siret: string; siren: string }>
> = {
  siret: ['numéro siret'],
  siren: ['numéro siren'],
};

export const coordonnéesExempleMap: FieldToExempleMapper<
  PlainType<Candidature.Coordonnées.ValueType>
> = {
  latitude: ['latitude', mapNumber],
  longitude: ['longitude', mapNumber],
};

export const autorisationExempleMap: FieldToExempleMapper<{
  numéro: string;
  date: DateTime.RawType;
  type: Candidature.TypeAutorisation.RawType;
}> = {
  date: [`date d'obtention de l'autorisation`, mapDateTime],
  numéro: [`numéro de l'autorisation`],
  type: [`type d'autorisation`],
};

export const formatAttestationGFExempleMap: FieldToExempleMapper<{
  format: string;
}> = {
  format: [`format attestation GF`],
};

export const dispositifDeStockageExempleMap: FieldToExempleMapper<Lauréat.Installation.DispositifDeStockage.RawType> =
  {
    installationAvecDispositifDeStockage: ['installation avec dispositif de stockage', mapBoolean],
    capacitéDuDispositifDeStockageEnKWh: ['capacité du dispositif', mapNumber],
    puissanceDuDispositifDeStockageEnKW: ['puissance du dispositif', mapNumber],
  };

export const natureDeLExploitationExempleMap: FieldToExempleMapper<{
  typeNatureDeLExploitation: Candidature.TypeDeNatureDeLExploitation.RawType;
  tauxPrévisionnelACI: number;
  tauxPrévisionnelACC: number;
}> = {
  typeNatureDeLExploitation: [
    "type de nature de l'exploitation",
    mapValueType(Candidature.TypeDeNatureDeLExploitation.convertirEnValueType),
  ],
  tauxPrévisionnelACI: ['taux prévisionnel aci', mapNumber],
  tauxPrévisionnelACC: ['taux prévisionnel acc', mapNumber],
};

export const raccordementExempleMap: FieldToExempleMapper<Candidature.RaccordementDépôt.RawType> = {
  référence: ['réference raccordement'],
  dateQualification: ['date qualification raccordement', mapDateTime],
};
