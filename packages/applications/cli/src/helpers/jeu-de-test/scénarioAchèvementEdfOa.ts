import type { Candidature } from '@potentiel-domain/projet';

import { ilYA, type ProjetJeuDeTest } from './projetJeuDeTest.js';

type LocalitéJeuDeTest = Candidature.Localité.RawType;

const localité = (
  commune: string,
  codePostal: string,
  département: string,
  région: string,
): LocalitéJeuDeTest => ({
  adresse1: '1 rue du Test',
  adresse2: '',
  commune,
  codePostal,
  département,
  région,
});

const bordeaux = localité('Bordeaux', '33000', 'Gironde', 'Nouvelle-Aquitaine');
const lyon = localité('Lyon', '69003', 'Rhône', 'Auvergne-Rhône-Alpes');
const toulouse = localité('Toulouse', '31000', 'Haute-Garonne', 'Occitanie');
const rennes = localité('Rennes', '35000', 'Ille-et-Vilaine', 'Bretagne');
const lille = localité('Lille', '59000', 'Nord', 'Hauts-de-France');
const nantes = localité('Nantes', '44000', 'Loire-Atlantique', 'Pays de la Loire');
const dijon = localité('Dijon', '21000', "Côte-d'Or", 'Bourgogne-Franche-Comté');
const strasbourg = localité('Strasbourg', '67000', 'Bas-Rhin', 'Grand Est');
const orléans = localité('Orléans', '45000', 'Loiret', 'Centre-Val de Loire');
const caen = localité('Caen', '14000', 'Calvados', 'Normandie');
const grenoble = localité('Grenoble', '38000', 'Isère', 'Auvergne-Rhône-Alpes');
const marseille = localité('Marseille', '13001', 'Bouches-du-Rhône', "Provence-Alpes-Côte d'Azur");
const paris = localité('Paris', '75011', 'Paris', 'Île-de-France');
const saintDenisRéunion = localité('Saint-Denis', '97400', 'La Réunion', 'La Réunion');

const dateNotification = ilYA({ mois: 24 });
const dateImport = ilYA({ mois: 25 });

const détailsSol = (typeDeTerrain: string, trackers: 'Oui' | 'Non') => ({
  "Type de terrain d'implantation (pièce n°3)": typeDeTerrain,
  'Technologie (Dispositifs de suivi de la course du soleil *)': trackers,
});

export const scénarioAchèvementEdfOa = {
  dateImport,
  dateNotification,
  projets: [
    {
      numéroCRE: 'EDFOA-V2-01',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert:
        'En attente - 1 dossier (DCR + MES), SIRET, coordonnées, trackers, coefficient K choisi',
      dépôt: {
        localité: bordeaux,
        numéroIdentification: { siret: '12345678200010' },
        coordonnées: { latitude: 44.8378, longitude: -0.5792 },
        coefficientKChoisi: true,
        actionnariat: 'financement-collectif',
        typologieInstallation: [{ typologie: 'sol.non-précisé' }],
      },
      détails: détailsSol('cas 1', 'Oui'),
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          référence: 'BDX-RP-2024-000001',
          dateDemandeComplète: ilYA({ mois: 20 }),
          dateMiseEnService: ilYA({ mois: 3 }),
        },
      ],
      achèvement: { initiéLe: ilYA({ jours: 60 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-02',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert:
        'En attente - 2 dossiers (dont 1 sans MES), SIREN seul, sans coordonnées, puissance modifiée, coefficient K non choisi',
      dépôt: {
        localité: lyon,
        numéroIdentification: { siren: '987654324' },
        coefficientKChoisi: false,
        puissance: 3,
      },
      détails: détailsSol('cas 2 bis', 'Non'),
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          référence: 'LYO-RP-2024-000002',
          dateDemandeComplète: ilYA({ mois: 20 }),
          dateMiseEnService: ilYA({ mois: 2 }),
        },
        {
          référence: 'LYO-RP-2024-000003',
          dateDemandeComplète: ilYA({ mois: 10 }),
        },
      ],
      puissanceModifiée: 2.7,
      achèvement: { initiéLe: ilYA({ jours: 20 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-03',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert: 'En attente - aucun dossier de raccordement, terrain cas mixte',
      dépôt: { localité: toulouse },
      détails: détailsSol('cas 1 et 3', 'Non'),
      typeReprésentantLégal: 'personne-physique',
      achèvement: { initiéLe: ilYA({ jours: 5 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-04',
      appelOffre: 'PPE2 - Sol',
      période: '7',
      casCouvert: 'En attente - autre période (filtre periode), 1 dossier sans MES',
      dépôt: { localité: rennes },
      détails: détailsSol('cas 3', 'Oui'),
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          référence: 'REN-RP-2024-000004',
          dateDemandeComplète: ilYA({ mois: 18 }),
        },
      ],
      achèvement: { initiéLe: ilYA({ jours: 45 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-05',
      appelOffre: 'PPE2 - Sol',
      période: '7',
      casCouvert: 'Achevé - date d’achèvement transmise, absent de la liste en attente',
      dépôt: { localité: lille },
      détails: détailsSol('cas 2', 'Non'),
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          référence: 'LIL-RP-2024-000005',
          dateDemandeComplète: ilYA({ mois: 20 }),
          dateMiseEnService: ilYA({ mois: 4 }),
        },
      ],
      achèvement: { initiéLe: ilYA({ jours: 90 }), dateAchèvement: ilYA({ jours: 30 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-06',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert: 'Actif - achèvement non initié, absent de la liste en attente',
      dépôt: { localité: nantes },
      détails: détailsSol('cas 4', 'Non'),
      typeReprésentantLégal: 'personne-morale',
    },
    {
      numéroCRE: 'EDFOA-V2-07',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert: 'Abandonné - abandon accordé sans initiation d’achèvement',
      dépôt: { localité: dijon },
      détails: détailsSol('cas 1', 'Non'),
      typeReprésentantLégal: 'personne-morale',
      abandon: 'accordé',
    },
    {
      numéroCRE: 'EDFOA-V2-08',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert:
        'Abandonné - achèvement initié puis abandon accordé (listé en attente avec statut abandonné)',
      dépôt: { localité: strasbourg },
      détails: détailsSol('cas 2', 'Oui'),
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: ilYA({ jours: 50 }) },
      abandon: 'accordé',
    },
    {
      numéroCRE: 'EDFOA-V2-09',
      appelOffre: 'PPE2 - Eolien',
      période: '10',
      casCouvert: 'En attente - éolien (MW), vente avec injection en totalité, collectivité',
      dépôt: {
        localité: orléans,
        coefficientKChoisi: true,
        natureDeLExploitation: { typeNatureDeLExploitation: 'vente-avec-injection-en-totalité' },
      },
      typeReprésentantLégal: 'collectivité',
      raccordements: [
        {
          référence: 'ORL-RP-2024-000009',
          dateDemandeComplète: ilYA({ mois: 20 }),
          dateMiseEnService: ilYA({ mois: 1 }),
        },
      ],
      achèvement: { initiéLe: ilYA({ jours: 30 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-10',
      appelOffre: 'PPE2 - Eolien',
      période: '10',
      casCouvert:
        'En attente - éolien, autoconsommation individuelle et collective (taux ACI/ACC), représentant légal "autre"',
      dépôt: {
        localité: caen,
        coefficientKChoisi: false,
        natureDeLExploitation: {
          typeNatureDeLExploitation: 'autoconsommation-individuelle-et-collective',
          tauxPrévisionnelACI: 40,
          tauxPrévisionnelACC: 30,
        },
      },
      typeReprésentantLégal: 'autre',
      achèvement: { initiéLe: ilYA({ jours: 15 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-11',
      appelOffre: 'PPE2 - Neutre',
      période: '4',
      casCouvert: 'En attente - hydraulique (MW), GRD hors Enedis, gouvernance partagée',
      dépôt: {
        localité: grenoble,
        technologie: 'hydraulique',
        actionnariat: 'gouvernance-partagée',
      },
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: ilYA({ jours: 10 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-12',
      appelOffre: 'PPE2 - Neutre',
      période: '4',
      casCouvert: 'En attente - AO neutre, technologie pv',
      dépôt: { localité: marseille, technologie: 'pv' },
      typeReprésentantLégal: 'personne-morale',
      raccordements: [
        {
          référence: 'MRS-RP-2024-000012',
          dateDemandeComplète: ilYA({ mois: 15 }),
          dateMiseEnService: ilYA({ mois: 2 }),
        },
      ],
      achèvement: { initiéLe: ilYA({ jours: 25 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-13',
      appelOffre: 'PPE2 - Autoconsommation métropole',
      période: '4',
      casCouvert: 'En attente - AO autoconsommation, typologie bâtiment neuf',
      dépôt: {
        localité: paris,
        technologie: 'pv',
        typologieInstallation: [{ typologie: 'bâtiment.neuf' }],
      },
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: ilYA({ jours: 35 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-14',
      appelOffre: 'PPE2 - ZNI',
      période: '4',
      famille: '1',
      casCouvert: 'Hors périmètre EDF OA (ZNI) - ne doit jamais être retourné',
      dépôt: { localité: saintDenisRéunion },
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: ilYA({ jours: 12 }) },
    },
    {
      numéroCRE: 'EDFOA-V2-15',
      appelOffre: 'PPE2 - Sol',
      période: '8',
      casCouvert: 'En attente - achèvement initié puis demande d’abandon en cours (statut actif)',
      dépôt: { localité: bordeaux },
      détails: détailsSol('cas 1', 'Non'),
      typeReprésentantLégal: 'personne-morale',
      achèvement: { initiéLe: ilYA({ jours: 8 }) },
      abandon: 'demandé',
    },
  ] satisfies Array<ProjetJeuDeTest>,
};
