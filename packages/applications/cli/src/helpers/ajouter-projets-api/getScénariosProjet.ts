import type { DateTime } from '@potentiel-domain/common';
import type { Candidature, IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import { getDateAvecSoustraction } from './getDateAvecSoustraction.js';
import { getDétailsSol } from './getDétailsSol.js';

const dateNotification = getDateAvecSoustraction({ mois: 24 });
const dateImport = getDateAvecSoustraction({ mois: 25 });

export type ScénarioProjet = {
  identifiantProjet: IdentifiantProjet.RawType;
  numéroCRE: string;
  appelOffre: string;
  période: string;
  famille?: string;
  casCouvert: string;
  dépôt: Partial<Candidature.Dépôt.RawType> & Pick<Candidature.Dépôt.RawType, 'localité'>;
  détails?: Record<string, string>;
  typeReprésentantLégal?: Exclude<
    Lauréat.ReprésentantLégal.TypeReprésentantLégal.RawType,
    'inconnu'
  >;
  raccordements: Array<{
    /** Doit respecter le format du gestionnaire de réseau de la commune (ex: SDO-RP-2024 pour Enedis) */
    préfixeRéférence: string;
    dateDemandeComplète: DateTime.RawType;
    dateMiseEnService?: DateTime.RawType;
  }>;
  puissanceModifiée?: number;
  achèvement?: {
    initiéLe: DateTime.RawType;
    dateAchèvement?: DateTime.RawType;
  };
  abandon?: 'demandé' | 'accordé';
};

/**
 * Les communes doivent avoir un code postal unique et ne pas avoir d'arrondissements :
 * les autres (ex: Bordeaux, Lyon, Paris) ne sont pas trouvées par `récupérerGRDParVille`,
 * et le raccordement serait attribué à un gestionnaire de réseau inconnu.
 */
export const getScénariosProjet = () => {
  const scénarios: Array<ScénarioProjet> = [
    {
      identifiantProjet: 'PPE2 - Sol#8##EDFOA-V2-01',
      numéroCRE: 'EDFOA-V2-01',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert:
        'En attente - 1 dossier (DCR + MES), SIRET, coordonnées, trackers, coefficient K choisi',
      dépôt: {
        localité: {
          commune: 'Mérignac',
          codePostal: '33700',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Gironde',
          région: 'Nouvelle-Aquitaine',
        },
        numéroIdentification: { siret: '12345678200010' },
        coordonnées: { latitude: 44.8386, longitude: -0.6436 },
        coefficientKChoisi: true,
        actionnariat: 'financement-collectif',
        typologieInstallation: [{ typologie: 'sol.non-précisé' }],
      },
      détails: getDétailsSol({ typeDeTerrain: 'cas 1', trackers: 'Oui' }),
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          préfixeRéférence: 'SDO-RP-2024',
          dateDemandeComplète: getDateAvecSoustraction({ mois: 20 }),
          dateMiseEnService: getDateAvecSoustraction({ mois: 3 }),
        },
      ],
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 60 }) },
    },
    {
      identifiantProjet: 'PPE2 - Sol#8##EDFOA-V2-02',
      numéroCRE: 'EDFOA-V2-02',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert:
        'En attente - 2 dossiers (dont 1 sans MES), SIREN seul, sans coordonnées, puissance modifiée, coefficient K non choisi',
      dépôt: {
        localité: {
          commune: 'Villeurbanne',
          codePostal: '69100',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Rhône',
          région: 'Auvergne-Rhône-Alpes',
        },
        numéroIdentification: { siren: '987654324' },
        coefficientKChoisi: false,
        puissance: 3,
      },
      détails: getDétailsSol({ typeDeTerrain: 'cas 2 bis', trackers: 'Non' }),
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          préfixeRéférence: 'RAB-RP-2024',
          dateDemandeComplète: getDateAvecSoustraction({ mois: 20 }),
          dateMiseEnService: getDateAvecSoustraction({ mois: 2 }),
        },
        {
          préfixeRéférence: 'RAB-RP-2024',
          dateDemandeComplète: getDateAvecSoustraction({ mois: 10 }),
        },
      ],
      puissanceModifiée: 2.7,
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 20 }) },
    },
    {
      identifiantProjet: 'PPE2 - Sol#8##EDFOA-V2-03',
      numéroCRE: 'EDFOA-V2-03',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert: 'En attente - aucun dossier de raccordement, terrain cas mixte',
      dépôt: {
        localité: {
          commune: 'Colomiers',
          codePostal: '31770',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Haute-Garonne',
          région: 'Occitanie',
        },
      },
      détails: getDétailsSol({ typeDeTerrain: 'cas 1 et 3', trackers: 'Non' }),
      typeReprésentantLégal: 'personne-physique',
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 5 }) },
      raccordements: [],
    },
    {
      identifiantProjet: 'PPE2 - Sol#7##EDFOA-V2-04',
      numéroCRE: 'EDFOA-V2-04',
      appelOffre: 'PPE2 - Sol',
      période: '7',
      casCouvert: 'En attente - autre période (filtre periode), 1 dossier sans MES',
      dépôt: {
        localité: {
          commune: 'Saint-Malo',
          codePostal: '35400',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Ille-et-Vilaine',
          région: 'Bretagne',
        },
      },
      détails: getDétailsSol({ typeDeTerrain: 'cas 3', trackers: 'Oui' }),
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          préfixeRéférence: 'OUE-RP-2024',
          dateDemandeComplète: getDateAvecSoustraction({ mois: 18 }),
        },
      ],
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 45 }) },
    },
    {
      identifiantProjet: 'PPE2 - Sol#7##EDFOA-V2-05',
      numéroCRE: 'EDFOA-V2-05',
      appelOffre: 'PPE2 - Sol',
      période: '7',
      casCouvert: 'Achevé - date d’achèvement transmise, absent de la liste en attente',
      dépôt: {
        localité: {
          commune: 'Roubaix',
          codePostal: '59100',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Nord',
          région: 'Hauts-de-France',
        },
      },
      détails: getDétailsSol({ typeDeTerrain: 'cas 2', trackers: 'Non' }),
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          préfixeRéférence: 'MMN-RP-2024',
          dateDemandeComplète: getDateAvecSoustraction({ mois: 20 }),
          dateMiseEnService: getDateAvecSoustraction({ mois: 4 }),
        },
      ],
      achèvement: {
        initiéLe: getDateAvecSoustraction({ jours: 90 }),
        dateAchèvement: getDateAvecSoustraction({ jours: 30 }),
      },
    },
    {
      identifiantProjet: 'PPE2 - Sol#8##EDFOA-V2-06',
      numéroCRE: 'EDFOA-V2-06',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert: 'Actif - achèvement non initié, absent de la liste en attente',
      dépôt: {
        localité: {
          commune: 'Saint-Nazaire',
          codePostal: '44600',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Loire-Atlantique',
          région: 'Pays de la Loire',
        },
      },
      détails: getDétailsSol({ typeDeTerrain: 'cas 4', trackers: 'Non' }),
      typeReprésentantLégal: 'personne-morale',
      raccordements: [],
    },
    {
      identifiantProjet: 'PPE2 - Sol#8##EDFOA-V2-07',
      numéroCRE: 'EDFOA-V2-07',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert: 'Abandonné - abandon accordé sans initiation d’achèvement',
      dépôt: {
        localité: {
          commune: 'Dijon',
          codePostal: '21000',
          adresse1: '1 rue du test',
          adresse2: '',
          département: "Côte-d'Or",
          région: 'Bourgogne-Franche-Comté',
        },
      },
      détails: getDétailsSol({ typeDeTerrain: 'cas 1', trackers: 'Non' }),
      typeReprésentantLégal: 'personne-morale',
      abandon: 'accordé',
      raccordements: [],
    },
    {
      identifiantProjet: 'PPE2 - Sol#8##EDFOA-V2-08',
      numéroCRE: 'EDFOA-V2-08',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert:
        'Abandonné - achèvement initié puis abandon accordé (listé en attente avec statut abandonné)',
      dépôt: {
        localité: {
          commune: 'Schiltigheim',
          codePostal: '67300',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Bas-Rhin',
          région: 'Grand Est',
        },
      },
      détails: getDétailsSol({ typeDeTerrain: 'cas 2', trackers: 'Oui' }),
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 50 }) },
      abandon: 'accordé',
      raccordements: [],
    },
    {
      identifiantProjet: 'PPE2 - Eolien#10##EDFOA-V2-09',
      numéroCRE: 'EDFOA-V2-09',
      appelOffre: 'PPE2 - Eolien',
      période: '10',
      casCouvert: 'En attente - éolien (MW), vente avec injection en totalité, collectivité',
      dépôt: {
        localité: {
          commune: 'Montargis',
          codePostal: '45200',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Loiret',
          région: 'Centre-Val de Loire',
        },
        coefficientKChoisi: true,
        natureDeLExploitation: { typeNatureDeLExploitation: 'vente-avec-injection-en-totalité' },
      },
      typeReprésentantLégal: 'collectivité',
      raccordements: [
        {
          préfixeRéférence: 'GCE-RP-2024',
          dateDemandeComplète: getDateAvecSoustraction({ mois: 20 }),
          dateMiseEnService: getDateAvecSoustraction({ mois: 1 }),
        },
      ],
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 30 }) },
    },
    {
      identifiantProjet: 'PPE2 - Eolien#10##EDFOA-V2-10',
      numéroCRE: 'EDFOA-V2-10',
      appelOffre: 'PPE2 - Eolien',
      période: '10',
      casCouvert:
        'En attente - éolien, autoconsommation individuelle et collective (taux ACI/ACC), représentant légal "autre"',
      dépôt: {
        localité: {
          commune: 'Caen',
          codePostal: '14000',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Calvados',
          région: 'Normandie',
        },
        coefficientKChoisi: false,
        natureDeLExploitation: {
          typeNatureDeLExploitation: 'autoconsommation-individuelle-et-collective',
          tauxPrévisionnelACI: 40,
          tauxPrévisionnelACC: 30,
        },
      },
      typeReprésentantLégal: 'autre',
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 15 }) },
      raccordements: [],
    },
    {
      identifiantProjet: 'PPE2 - Neutre#4##EDFOA-V2-11',
      numéroCRE: 'EDFOA-V2-11',
      appelOffre: 'PPE2 - Neutre',
      période: '4',
      casCouvert: 'En attente - hydraulique (MW), GRD hors Enedis, gouvernance partagée',
      dépôt: {
        localité: {
          commune: 'Colmar',
          codePostal: '68000',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Haut-Rhin',
          région: 'Grand Est',
        },
        technologie: 'hydroélectrique',
        actionnariat: 'gouvernance-partagée',
      },
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 10 }) },
      raccordements: [],
    },
    {
      identifiantProjet: 'PPE2 - Neutre#4##EDFOA-V2-12',
      numéroCRE: 'EDFOA-V2-12',
      appelOffre: 'PPE2 - Neutre',
      période: '4',
      casCouvert: 'En attente - AO neutre, technologie pv',
      dépôt: {
        localité: {
          commune: 'Aubagne',
          codePostal: '13400',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Bouches-du-Rhône',
          région: "Provence-Alpes-Côte d'Azur",
        },
        technologie: 'pv',
      },
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          préfixeRéférence: 'MED-RP-2024',
          dateDemandeComplète: getDateAvecSoustraction({ mois: 15 }),
          dateMiseEnService: getDateAvecSoustraction({ mois: 2 }),
        },
      ],
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 25 }) },
    },
    {
      identifiantProjet: 'PPE2 - Autoconsommation métropole#4##EDFOA-V2-13',
      numéroCRE: 'EDFOA-V2-13',
      appelOffre: 'PPE2 - Autoconsommation métropole',
      période: '4',
      casCouvert: 'En attente - AO autoconsommation, typologie bâtiment neuf',
      dépôt: {
        localité: {
          commune: 'Montreuil',
          codePostal: '93100',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Seine-Saint-Denis',
          région: 'Île-de-France',
        },
        technologie: 'pv',
        typologieInstallation: [{ typologie: 'bâtiment.neuf' }],
      },
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 35 }) },
      raccordements: [],
    },
    {
      identifiantProjet: 'PPE2 - ZNI#4#1#EDFOA-V2-14',
      numéroCRE: 'EDFOA-V2-14',
      appelOffre: 'PPE2 - ZNI',
      période: '4',
      famille: '1',
      casCouvert: 'Hors périmètre EDF OA (ZNI) - ne doit jamais être retourné',
      dépôt: {
        localité: {
          commune: 'Saint-Denis',
          codePostal: '97400',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'La Réunion',
          région: 'La Réunion',
        },
      },
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 12 }) },
      raccordements: [],
    },
    {
      identifiantProjet: 'PPE2 - Sol#8##EDFOA-V2-15',
      numéroCRE: 'EDFOA-V2-15',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert: 'En attente - achèvement initié puis demande d’abandon en cours (statut actif)',
      dépôt: {
        localité: {
          commune: 'Mérignac',
          codePostal: '33700',
          adresse1: '1 rue du test',
          adresse2: '',
          département: 'Gironde',
          région: 'Nouvelle-Aquitaine',
        },
      },
      détails: getDétailsSol({ typeDeTerrain: 'cas 1', trackers: 'Non' }),
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: getDateAvecSoustraction({ jours: 8 }) },
      abandon: 'demandé',
      raccordements: [],
    },
  ];

  return {
    dateImport,
    dateNotification,
    scénarios,
  };
};
