import { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import {
  type Joined,
  type JoinOptionsParams,
  type LeftJoin,
  type List,
  Where,
  type WhereOptions,
} from '@potentiel-domain/entity';
import { GestionnaireRéseau } from '@potentiel-domain/reseau';

import type { AccèsEntity } from '#accès';
import {
  type CandidatureEntity,
  type DétailCandidatureEntity,
  Localité,
  TypeDeNatureDeLExploitation,
  type TypeDeTerrainDImplantation,
} from '#candidature';
import { type LauréatEntity, Raccordement, ReprésentantLégal, StatutLauréat } from '#lauréat';
import type { FournisseurEntity } from '#lauréat/fournisseur';
import type { InstallationEntity } from '#lauréat/installation';
import type { NatureDeLExploitationEntity } from '#lauréat/nature-de-l-exploitation';
import type { ProducteurEntity } from '#lauréat/producteur';
import type { PuissanceEntity } from '#lauréat/puissance';
import type { DossierRaccordementEntity, RaccordementEntity } from '#lauréat/raccordement';
import type { ReprésentantLégalEntity } from '#lauréat/représentantLégal';
import { Candidature, IdentifiantProjet } from '#projet';
import { getCoefficientKLauréat } from '../../_helpers/getCoefficientKLauréat.js';
import type { AchèvementEntity } from '../achèvement.entity.js';

type DossierRaccordementPourAchèvement = {
  référence: Raccordement.RéférenceDossierRaccordement.ValueType;
  dateDemandeComplète?: DateTime.ValueType;
  dateMiseEnService?: DateTime.ValueType;
};

export type DonnéesProjetPourAchèvementReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  nomProjet: string;
  nomCandidat: string;
  emailContact: string;
  dateNotification: DateTime.ValueType;
  producteur: {
    raisonSociale: string;
    siren?: string;
    siret?: string;
  };
  dossiersRaccordement: Array<DossierRaccordementPourAchèvement>;
  puissance: number;
  puissanceInitiale: number;
  cahierDesCharges: AppelOffre.RéférenceCahierDesCharges.ValueType;
  localité: Localité.ValueType;
  représentantLégal: {
    nom: string;
    type: ReprésentantLégal.TypeReprésentantLégal.ValueType;
  };
  emailPorteurs: Array<Email.ValueType>;
  typeActionnariat?: Candidature.TypeActionnariat.ValueType;
  prix: number;
  coefficientKChoisi: boolean;
  presenceDeTrackers?: boolean;
  gestionnaireRéseau?: {
    raisonSociale: string;
    identifiantGestionnaireRéseau: GestionnaireRéseau.IdentifiantGestionnaireRéseau.ValueType;
  };
  typologieInstallation: Array<Candidature.TypologieInstallation.ValueType>;
  statut: StatutLauréat.ValueType;
  achèvementEnAttente: boolean;
  technologie: Candidature.TypeTechnologie.ValueType<AppelOffre.Technologie>;
  coordonnéesGéodésiques?: { latitude: number; longitude: number };
  natureDeLExploitation?: {
    type: TypeDeNatureDeLExploitation.ValueType;
    tauxPrévisionnelACI?: number;
    tauxPrévisionnelACC?: number;
  };
  évaluationCarboneSimplifiée: number;
  typeDeTerrain?: TypeDeTerrainDImplantation;
};

export type DonnéesProjetPourAchèvementJoins = [
  LauréatEntity,
  CandidatureEntity,
  PuissanceEntity,
  FournisseurEntity,
  ReprésentantLégalEntity,
  ProducteurEntity,
  LeftJoin<DétailCandidatureEntity>,
  LeftJoin<AccèsEntity>,
  LeftJoin<InstallationEntity>,
  LeftJoin<NatureDeLExploitationEntity>,
  LeftJoin<RaccordementEntity>,
];

type GetDonnéesProjetPourAchèvementJoinProps = {
  whereLauréat?: WhereOptions<Omit<LauréatEntity, 'type'>>;
};

export const getDonnéesProjetPourAchèvementJoin = ({
  whereLauréat,
}: GetDonnéesProjetPourAchèvementJoinProps = {}): JoinOptionsParams<
  AchèvementEntity,
  DonnéesProjetPourAchèvementJoins
>['join'] => [
  { entity: 'lauréat', on: 'identifiantProjet', where: whereLauréat },
  { entity: 'candidature', on: 'identifiantProjet' },
  { entity: 'puissance', on: 'identifiantProjet' },
  { entity: 'fournisseur', on: 'identifiantProjet' },
  { entity: 'représentant-légal', on: 'identifiantProjet' },
  { entity: 'producteur', on: 'identifiantProjet' },
  { entity: 'détail-candidature', on: 'identifiantProjet', type: 'left' },
  { entity: 'accès', on: 'identifiantProjet', type: 'left' },
  { entity: 'installation', on: 'identifiantProjet', type: 'left' },
  { entity: 'nature-de-l-exploitation', on: 'identifiantProjet', type: 'left' },
  { entity: 'raccordement', on: 'identifiantProjet', type: 'left' },
];

type ListerDonnéesRaccordementProps = {
  list: List;
  projets: ReadonlyArray<AchèvementEntity & Joined<DonnéesProjetPourAchèvementJoins>>;
};

export const listerDonnéesRaccordement = async ({
  list,
  projets,
}: ListerDonnéesRaccordementProps) => {
  const { items: dossiers } = await list<DossierRaccordementEntity>('dossier-raccordement', {
    where: {
      identifiantProjet: Where.matchAny(projets.map((projet) => projet.identifiantProjet)),
    },
    orderBy: { référence: 'ascending' },
  });

  const codeEICs = projets
    .map((projet) => projet.raccordement?.identifiantGestionnaireRéseau)
    .filter((codeEIC) => codeEIC !== undefined);

  const { items: gestionnaires } = await list<GestionnaireRéseau.GestionnaireRéseauEntity>(
    'gestionnaire-réseau',
    {
      where: {
        codeEIC: Where.matchAny(codeEICs),
      },
    },
  );

  return { dossiers, gestionnaires };
};

type ListerAppelsOffresProps = {
  list: List;
  projets: ReadonlyArray<AchèvementEntity & Joined<DonnéesProjetPourAchèvementJoins>>;
};

export const listerAppelsOffres = async ({ list, projets }: ListerAppelsOffresProps) => {
  const { items } = await list<AppelOffre.AppelOffreEntity>('appel-offre', {
    where: {
      id: Where.matchAny([...new Set(projets.map(({ lauréat }) => lauréat.appelOffre))]),
    },
  });

  return items;
};

type MapToDonnéesProjetPourAchèvementReadModelProps = {
  projet: AchèvementEntity & Joined<DonnéesProjetPourAchèvementJoins>;
  dossiers: ReadonlyArray<DossierRaccordementEntity>;
  gestionnaires: ReadonlyArray<GestionnaireRéseau.GestionnaireRéseauEntity>;
  appelsOffres: ReadonlyArray<AppelOffre.AppelOffreEntity>;
};

export const mapToDonnéesProjetPourAchèvementReadModel = ({
  projet: {
    identifiantProjet,
    estAchevé,
    initiation,
    lauréat: {
      appelOffre,
      période,
      famille,
      localité,
      nomProjet,
      notifiéLe,
      statut,
      cahierDesCharges,
      coordonnées,
    },
    candidature: {
      nomCandidat,
      emailContact,
      prixReference,
      coefficientKChoisi,
      puissance: puissanceInitiale,
      actionnariat,
      technologieCalculée,
    },
    puissance: { puissance },
    'détail-candidature': détail,
    producteur,
    'représentant-légal': représentantLégal,
    accès,
    installation,
    'nature-de-l-exploitation': natureDeLExploitation,
    fournisseur,
    raccordement,
  },
  dossiers,
  gestionnaires,
  appelsOffres,
}: MapToDonnéesProjetPourAchèvementReadModelProps): DonnéesProjetPourAchèvementReadModel => {
  const gestionnaire = gestionnaires.find(
    ({ codeEIC }) => codeEIC === raccordement?.identifiantGestionnaireRéseau,
  );

  return {
    identifiantProjet: IdentifiantProjet.convertirEnValueType(identifiantProjet),
    nomProjet,
    nomCandidat,
    emailContact,
    dateNotification: DateTime.convertirEnValueType(notifiéLe),
    producteur: {
      raisonSociale: producteur.nom,
      siren: producteur.numéroIdentification?.siren,
      siret: producteur.numéroIdentification?.siret,
    },
    dossiersRaccordement: dossiers
      .filter((dossier) => dossier.identifiantProjet === identifiantProjet)
      .map(({ référence, demandeComplèteRaccordement, miseEnService }) => ({
        référence: Raccordement.RéférenceDossierRaccordement.convertirEnValueType(référence),
        dateDemandeComplète: demandeComplèteRaccordement?.dateQualification
          ? DateTime.convertirEnValueType(demandeComplèteRaccordement.dateQualification)
          : undefined,
        dateMiseEnService: miseEnService
          ? DateTime.convertirEnValueType(miseEnService.dateMiseEnService)
          : undefined,
      })),
    puissance,
    puissanceInitiale,
    cahierDesCharges: AppelOffre.RéférenceCahierDesCharges.convertirEnValueType(cahierDesCharges),
    localité: Localité.bind(localité),
    représentantLégal: {
      nom: représentantLégal.nomReprésentantLégal,
      type: ReprésentantLégal.TypeReprésentantLégal.convertirEnValueType(
        représentantLégal.typeReprésentantLégal,
      ),
    },
    emailPorteurs:
      accès?.utilisateursAyantAccès.map((utilisateur) => Email.convertirEnValueType(utilisateur)) ??
      [],
    typeActionnariat: actionnariat
      ? Candidature.TypeActionnariat.convertirEnValueType(actionnariat)
      : undefined,
    prix: prixReference,
    coefficientKChoisi: !!getCoefficientKLauréat({
      identifiantPériode: période,
      identifiantFamille: famille,
      référenceCDC: cahierDesCharges,
      appelOffre: appelsOffres.find(({ id }) => id === appelOffre) as AppelOffre.AppelOffreEntity,
      coefficientKChoisi,
      technologie: technologieCalculée,
    }),
    presenceDeTrackers: détail?.pv?.trackers,
    gestionnaireRéseau: gestionnaire
      ? {
          raisonSociale: gestionnaire.raisonSociale,
          identifiantGestionnaireRéseau:
            GestionnaireRéseau.IdentifiantGestionnaireRéseau.convertirEnValueType(
              gestionnaire.codeEIC,
            ),
        }
      : undefined,
    typologieInstallation:
      installation?.typologieInstallation?.map(
        Candidature.TypologieInstallation.convertirEnValueType,
      ) ?? [],
    statut: StatutLauréat.convertirEnValueType(statut),
    achèvementEnAttente: !!initiation && !estAchevé,
    technologie: Candidature.TypeTechnologie.convertirEnValueType(technologieCalculée),
    coordonnéesGéodésiques: coordonnées,
    natureDeLExploitation: natureDeLExploitation
      ? {
          type: TypeDeNatureDeLExploitation.convertirEnValueType(
            natureDeLExploitation.typeNatureDeLExploitation,
          ),
          tauxPrévisionnelACI: natureDeLExploitation.tauxPrévisionnelACI,
          tauxPrévisionnelACC: natureDeLExploitation.tauxPrévisionnelACC,
        }
      : undefined,
    évaluationCarboneSimplifiée: fournisseur.évaluationCarboneSimplifiée,
    typeDeTerrain: détail?.pv?.typeTerrainImplantation,
  };
};
