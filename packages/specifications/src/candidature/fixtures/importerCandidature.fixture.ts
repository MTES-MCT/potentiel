import { faker } from '@faker-js/faker';

import { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime } from '@potentiel-domain/common';
import type { PlainType } from '@potentiel-domain/core';
import { appelsOffreData } from '@potentiel-domain/inmemory-referential';
import { Candidature, IdentifiantProjet } from '@potentiel-domain/projet';

import { getAppelOffresChampsSupplémentaires, getPériodeData } from '#helpers';
import { AbstractFixture, type DeepPartial } from '../../fixture.js';

interface ImporterCandidature {
  dépôtValue: Candidature.Dépôt.RawType;
  instructionValue: Candidature.Instruction.RawType;
  détailsValue: Record<string, string>;
  importéPar: string;
  importéLe: string;
}

export type ImporterCandidatureFixtureCréerProps = {
  importéPar: string;
  importéLe?: string;
  dépôt?: Omit<DeepPartial<ImporterCandidature['dépôtValue']>, 'fournisseurs'>;
  instruction: DeepPartial<ImporterCandidature['instructionValue']> &
    Pick<ImporterCandidature['instructionValue'], 'statut'>;
  identifiantProjet?: Partial<PlainType<IdentifiantProjet.ValueType>>;
  détails?: ImporterCandidature['détailsValue'];
};

export class ImporterCandidatureFixture
  extends AbstractFixture<ImporterCandidature>
  implements ImporterCandidature
{
  #identifiantProjet!: IdentifiantProjet.RawType;
  get identifiantProjet(): IdentifiantProjet.RawType {
    return this.#identifiantProjet;
  }

  #dépôtValue!: ImporterCandidature['dépôtValue'];
  get dépôtValue() {
    return this.#dépôtValue;
  }

  #rawDépôtValue!: ImporterCandidature['dépôtValue'];
  get rawDépôtValue() {
    return this.#rawDépôtValue;
  }

  #instructionValue!: ImporterCandidature['instructionValue'];
  get instructionValue() {
    return this.#instructionValue;
  }

  #importéPar: string = '';
  get importéPar() {
    return this.#importéPar;
  }
  #importéLe: string = '';
  get importéLe() {
    return this.#importéLe;
  }

  #détailsValue: Record<string, string> = {};
  get détailsValue() {
    return this.#détailsValue;
  }

  /**
   * @deprecated kept for retro-compat, prefer dépôtValue & instructionValue
   */
  get values() {
    const dépôt = this.dépôtValue;
    return {
      nomProjetValue: dépôt.nomProjet,
      nomCandidatValue: dépôt.nomCandidat,
      emailContactValue: dépôt.emailContact,
      sociétéMèreValue: dépôt.sociétéMère,
      puissanceValue: dépôt.puissance,
      nomReprésentantLégalValue: dépôt.nomReprésentantLégal,
      localitéValue: dépôt.localité,
      typeGarantiesFinancièresValue: dépôt.typeGarantiesFinancières,
      dateÉchéanceGfValue: dépôt.dateÉchéanceGf,
    };
  }

  créer({
    identifiantProjet: { appelOffre, famille, numéroCRE, période } = {},
    instruction,
    dépôt,
    importéPar,
    importéLe,
    détails,
  }: ImporterCandidatureFixtureCréerProps): Readonly<ImporterCandidatureFixture> {
    const identifiantProjet = getValidFakeIdentifiantProjet({
      appelOffre,
      famille,
      numéroCRE,
      période,
    });

    const dépôtValue = créerDépôt(identifiantProjet, dépôt);

    const dépôtValueEnMWc = {
      ...dépôtValue,
      puissance: convertirPuissanceEnMWc({
        puissance: dépôtValue.puissance,
        appelOffresId: identifiantProjet.appelOffre,
      }),
      puissanceDeSite:
        dépôtValue.puissanceDeSite !== undefined
          ? convertirPuissanceEnMWc({
              puissance: dépôtValue.puissanceDeSite,
              appelOffresId: identifiantProjet.appelOffre,
            })
          : undefined,
    };

    const périodeDetails = getPériodeData({
      appelOffresId: identifiantProjet.appelOffre,
      périodeId: identifiantProjet.période,
    });

    const defaultVolumeRéservé =
      périodeDetails?.volumeRéservé && instruction.statut === 'classé'
        ? faker.datatype.boolean()
        : périodeDetails?.volumeRéservé && instruction.statut === 'éliminé'
          ? false
          : undefined;

    const instructionValue: ImporterCandidature['instructionValue'] = {
      motifÉlimination:
        instruction.motifÉlimination ??
        (instruction.statut === 'éliminé' ? faker.word.words() : undefined),
      noteTotale: instruction.noteTotale ?? faker.number.int({ min: 0, max: 5 }),
      statut: instruction.statut,
      volumeRéservé:
        'volumeRéservé' in instruction ? instruction.volumeRéservé : defaultVolumeRéservé,
    };

    const détailsValue: ImporterCandidature['détailsValue'] = {
      'Rendement nominal': '1234',
      ...détails,
    };

    this.#identifiantProjet = identifiantProjet.formatter();
    this.#dépôtValue = dépôtValueEnMWc;
    this.#rawDépôtValue = dépôtValue;
    this.#instructionValue = instructionValue;
    this.aÉtéCréé = true;
    this.#importéPar = importéPar;
    this.#importéLe = importéLe ?? new Date().toISOString();
    this.#détailsValue = détailsValue;

    return this;
  }
}

// Pour l'import, il est impératif que le projet soit sur une période non legacy
export function getValidFakeIdentifiantProjet(
  props: Partial<PlainType<IdentifiantProjet.ValueType>>,
): IdentifiantProjet.ValueType {
  const identifiantProjet = faker.potentiel.identifiantProjet(props);
  const { appelOffre, période } = IdentifiantProjet.convertirEnValueType(identifiantProjet);

  const périodeData = appelsOffreData
    .find((x) => x.id === appelOffre)
    ?.periodes.find((x) => x.id === période);

  if (!périodeData && props.période === undefined) {
    return getValidFakeIdentifiantProjet(props);
  }

  if (périodeData?.type === 'legacy' && !props.appelOffre && !props.période) {
    return getValidFakeIdentifiantProjet(props);
  }
  return IdentifiantProjet.convertirEnValueType(identifiantProjet);
}

export const créerDépôt = (
  identifiantProjet: IdentifiantProjet.ValueType,
  dépôt: Omit<DeepPartial<ImporterCandidature['dépôtValue']>, 'fournisseurs'> = {},
) => {
  const { appelOffre: appelOffresId, période: périodeId } = identifiantProjet;

  const appelOffresDetails = appelsOffreData.find((ao) => ao.id === appelOffresId);

  const champsSupplémentaires = getAppelOffresChampsSupplémentaires({
    appelOffresId,
    périodeId,
  });

  const localité: Candidature.Localité.RawType = {
    adresse1: faker.location.streetAddress(),
    adresse2: faker.location.secondaryAddress(),
    ...faker.potentiel.location(),
    ...dépôt.localité,
  };

  const dépôtValue: ImporterCandidature['dépôtValue'] = {
    typeGarantiesFinancières: dépôt?.typeGarantiesFinancières ?? 'consignation',
    nomProjet: faker.company.name(),
    nomCandidat: faker.person.fullName(),
    technologie: appelOffresDetails?.multiplesTechnologies
      ? faker.helpers.arrayElement(AppelOffre.technologies)
      : 'N/A',
    emailContact: faker.internet.email(),
    puissanceALaPointe: true,
    puissanceDuProjetInitial: faker.number.float({ min: 0.1, max: 3 }),
    sociétéMère: faker.company.name(),
    territoireProjet: '',
    historiqueAbandon: faker.helpers.arrayElement(Candidature.HistoriqueAbandon.types),
    puissance: faker.number.float({ min: 0.1, max: 3 }),
    prixReference: faker.number.float({ min: 0.1, max: 3 }),
    nomReprésentantLégal: faker.person.fullName(),
    evaluationCarboneSimplifiée: faker.number.float({ min: 0.1, max: 3 }),
    actionnariat: faker.helpers.maybe(() =>
      faker.helpers.arrayElement(Candidature.TypeActionnariat.types),
    ),
    dateÉchéanceGf: undefined,
    dateConstitutionGf: undefined,
    coefficientKChoisi:
      champsSupplémentaires.coefficientKChoisi?.type === 'requis'
        ? faker.datatype.boolean()
        : undefined,
    obligationDeSolarisation: undefined,
    puissanceDeSite:
      champsSupplémentaires.puissanceDeSite?.type === 'requis'
        ? faker.number.int({ min: 1, max: 100 })
        : undefined,
    fournisseurs: [
      {
        typeFournisseur: 'cellules' as const,
        nomDuFabricant: faker.company.name(),
        lieuDeFabrication: faker.location.country(),
      },
    ],
    installateur: undefined,
    numéroIdentification: faker.potentiel.numéroIdentification(),
    ...dépôt,
    localité,
    autorisation: getAutorisationFixture(
      dépôt.autorisation,
      champsSupplémentaires.autorisation?.type === 'requis',
    ),
    typologieInstallation: champsSupplémentaires?.typologieInstallation
      ? [{ typologie: 'bâtiment.neuf' }]
      : [],
    attestationConstitutionGf: dépôt.attestationConstitutionGf?.format
      ? { format: dépôt.attestationConstitutionGf.format }
      : undefined,
    dispositifDeStockage: getDispositifDeStockageFixture(
      dépôt.dispositifDeStockage,
      champsSupplémentaires.dispositifDeStockage?.type === 'requis',
    ),
    natureDeLExploitation: getNatureDeLExploitationFixture(
      dépôt.natureDeLExploitation,
      champsSupplémentaires.natureDeLExploitation?.type === 'requis',
    ),
    raccordements: dépôt.raccordements?.every((r) => r?.référence && r.dateQualification)
      ? (dépôt.raccordements as Candidature.Dépôt.RawType['raccordements'])
      : undefined,

    coordonnées:
      dépôt.coordonnées?.latitude !== undefined && dépôt.coordonnées.longitude !== undefined
        ? {
            latitude: dépôt.coordonnées.latitude,
            longitude: dépôt.coordonnées.longitude,
          }
        : undefined,
  };

  return dépôtValue;
};

const getDispositifDeStockageFixture = (
  dépôtValue: Partial<ImporterCandidature['dépôtValue']['dispositifDeStockage']>,
  champsRequis: boolean,
) => {
  const installationAvecDispositifDeStockage =
    dépôtValue &&
    Object.keys(dépôtValue).length > 0 &&
    dépôtValue.installationAvecDispositifDeStockage === undefined
      ? undefined
      : dépôtValue?.installationAvecDispositifDeStockage !== undefined
        ? dépôtValue.installationAvecDispositifDeStockage
        : champsRequis
          ? faker.datatype.boolean()
          : undefined;

  return installationAvecDispositifDeStockage === undefined
    ? undefined
    : {
        installationAvecDispositifDeStockage,
        capacitéDuDispositifDeStockageEnKWh: installationAvecDispositifDeStockage
          ? faker.number.float({ min: 0.001, fractionDigits: 3 })
          : undefined,
        puissanceDuDispositifDeStockageEnKW: installationAvecDispositifDeStockage
          ? faker.number.float({ min: 0.001, fractionDigits: 3 })
          : undefined,
        ...dépôtValue,
      };
};

const getNatureDeLExploitationFixture = (
  dépôtValue: Partial<ImporterCandidature['dépôtValue']['natureDeLExploitation']>,
  champsRequis: boolean,
) => {
  const typeNatureDeLExploitation =
    dépôtValue &&
    Object.keys(dépôtValue).length > 0 &&
    dépôtValue.typeNatureDeLExploitation === undefined
      ? undefined
      : dépôtValue?.typeNatureDeLExploitation !== undefined
        ? dépôtValue.typeNatureDeLExploitation
        : champsRequis
          ? faker.helpers.arrayElement(Candidature.TypeDeNatureDeLExploitation.types)
          : undefined;

  return typeNatureDeLExploitation === undefined
    ? undefined
    : {
        typeNatureDeLExploitation,
        tauxPrévisionnelACI:
          typeNatureDeLExploitation === 'autoconsommation-individuelle' ||
          typeNatureDeLExploitation === 'autoconsommation-individuelle-et-collective'
            ? faker.number.int({ min: 0, max: 100 })
            : undefined,
        tauxPrévisionnelACC:
          typeNatureDeLExploitation === 'autoconsommation-collective' ||
          typeNatureDeLExploitation === 'autoconsommation-individuelle-et-collective'
            ? faker.number.int({ min: 0, max: 100 })
            : undefined,
        ...dépôtValue,
      };
};

const getAutorisationFixture = (
  dépôtValue: Partial<ImporterCandidature['dépôtValue']['autorisation']>,
  champsRequis: boolean,
) => {
  const défaultValue: ImporterCandidature['dépôtValue']['autorisation'] = {
    date: DateTime.now().formatter(),
    numéro: '12',
    type: 'autorisation-d-urbanisme',
  };

  let autorisation: ImporterCandidature['dépôtValue']['autorisation'] | undefined;

  if (dépôtValue) {
    autorisation = { ...défaultValue, ...dépôtValue };
  } else if (champsRequis) {
    autorisation = défaultValue;
  }

  return autorisation;
};

const convertirPuissanceEnMWc = ({
  puissance,
  appelOffresId,
}: {
  puissance: number;
  appelOffresId: string;
}) => {
  const appelOffresDétails = appelsOffreData.find((ao) => ao.id === appelOffresId);
  return appelOffresDétails?.puissanceInitialeCandidatureEnKWc
    ? Number((puissance / 1000).toFixed(6))
    : puissance;
};
