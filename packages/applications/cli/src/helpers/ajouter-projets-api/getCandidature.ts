import { appelsOffreData } from '@potentiel-domain/inmemory-referential';
import type { Candidature } from '@potentiel-domain/projet';

import { getEmailPorteur } from './getEmailPorteur.js';
import type { ProjetJeuDeTest } from './getProjetsAvecVariantes.js';

export type CandidatureJeuDeTest = Omit<
  Candidature.ImporterCandidatureUseCase['data'],
  'importéLe' | 'importéPar'
>;

export const getCandidature = (projet: ProjetJeuDeTest): CandidatureJeuDeTest => {
  const appelOffreData = appelsOffreData.find(({ id }) => id === projet.appelOffre);
  const périodeData = appelOffreData?.periodes.find(({ id }) => id === projet.période);

  if (!appelOffreData || !périodeData) {
    throw new Error(`Période ${projet.appelOffre} - ${projet.période} introuvable`);
  }

  const champsSupplémentaires = {
    ...appelOffreData.champsSupplémentaires,
    ...périodeData.champsSupplémentaires,
  };

  const dépôtParDéfaut: Candidature.Dépôt.RawType = {
    nomProjet: `Projet test EDF OA ${projet.numéroCRE}`,
    nomCandidat: `Candidat ${projet.numéroCRE}`,
    emailContact: getEmailPorteur(projet),
    sociétéMère: '',
    nomReprésentantLégal: `Représentant ${projet.numéroCRE}`,
    prixReference: 80,
    localité: projet.dépôt.localité,
    coordonnées: undefined,
    historiqueAbandon: 'première-candidature',
    puissance: 2,
    puissanceALaPointe: false,
    puissanceDeSite: undefined,
    puissanceDuProjetInitial: undefined,
    coefficientKChoisi:
      champsSupplémentaires.coefficientKChoisi?.type === 'requis' ? true : undefined,
    evaluationCarboneSimplifiée: 350,
    technologie: appelOffreData.multiplesTechnologies ? 'pv' : 'N/A',
    actionnariat: undefined,
    typeGarantiesFinancières: 'consignation',
    dateÉchéanceGf: undefined,
    attestationConstitutionGf: undefined,
    dateConstitutionGf: undefined,
    territoireProjet: '',
    fournisseurs: [
      {
        typeFournisseur: 'cellules',
        nomDuFabricant: 'Fabricant test',
        lieuDeFabrication: 'France',
      },
    ],
    typologieInstallation: [],
    obligationDeSolarisation: undefined,
    autorisation: undefined,
    installateur: undefined,
    dispositifDeStockage: undefined,
    natureDeLExploitation: undefined,
    raccordements: undefined,
    numéroIdentification: { siren: '123456782' },
  };

  return {
    identifiantProjetValue: projet.identifiantProjet,
    dépôtValue: { ...dépôtParDéfaut, ...projet.dépôt },
    instructionValue: {
      statut: 'classé',
      noteTotale: 50,
      volumeRéservé: périodeData.volumeRéservé ? false : undefined,
    },
    détailsValue: {
      typeImport: 'csv',
      ...projet.détails,
    },
  };
};
