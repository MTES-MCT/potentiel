import { Routes } from '@potentiel-applications/routes';
import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { Lauréat } from '@potentiel-domain/projet';
import type { UserFiltersType } from '@potentiel-domain/utilisateur';

import type { MenuItem } from './UserBasedRoleNavigation';

type TypeDeGarantiesFinancièresÀInstruire =
  keyof Lauréat.GarantiesFinancières.ConsulterNombreDeGarantiesFinancièresÀInstruireReadModel;

type GetDemandesLinksProps = {
  estPorteur: boolean;
  autorité: 'dgec' | 'dreal' | undefined;
  keys: DemandeMenuItem['domaine'][];
  type?: TypeDeGarantiesFinancièresÀInstruire;
  userFilters?: UserFiltersType;
};

export type DemandeMenuItem = MenuItem &
  (
    | { domaine: AppelOffre.DomainesConcernésParMiseÀJour }
    | {
        domaine: 'garanties-financières';
        type: TypeDeGarantiesFinancièresÀInstruire;
      }
  );

export const getDemandesLinks = ({
  estPorteur,
  autorité,
  keys,
  type,
  userFilters,
}: GetDemandesLinksProps) => {
  const demandesOrderedByLabel: DemandeMenuItem[] = [
    {
      domaine: 'abandon',
      label: 'Abandon',
      url: Routes.Abandon.lister({
        statut: estPorteur
          ? ['demandé', 'en-instruction', 'confirmé', 'confirmation-demandée']
          : ['demandé', 'en-instruction', 'confirmé'],
        autorite: autorité,
        appelOffre: userFilters?.appelOffre,
        technologie: userFilters?.technologie,
      }),
      permission: 'abandon.lister.demandes',
    },
    {
      domaine: 'actionnaire',
      label: 'Actionnaire',
      url: Routes.Actionnaire.changement.lister({
        statut: ['demandé'],
        appelOffre: userFilters?.appelOffre,
        technologie: userFilters?.technologie,
      }),
      permission: 'actionnaire.listerChangement',
    },
    {
      domaine: 'délai',
      label: 'Délai',
      url: Routes.Délai.lister({
        statut: ['demandé', 'en-instruction'],
        autorite: autorité,
        appelOffre: userFilters?.appelOffre,
        technologie: userFilters?.technologie,
      }),
      permission: 'délai.listerDemandes',
    },

    {
      domaine: 'garanties-financières',
      type: 'demandeMainlevée',
      label: 'Demandes de mainlevée',
      url: Routes.GarantiesFinancières.demandeMainlevée.lister({
        statut: ['demandé', 'en-instruction'],
        appelOffre: userFilters?.appelOffre,
        technologie: userFilters?.technologie,
      }),
      permission: 'garantiesFinancières.mainlevée.lister',
    },

    {
      domaine: 'dispositifDeStockage',
      label: 'Dispositif de stockage',
      url: Routes.Installation.changement.dispositifDeStockage.lister,
      permission: 'installation.dispositifDeStockage.listerChangement',
    },

    {
      domaine: 'fournisseur',
      label: 'Fournisseur',
      url: Routes.Fournisseur.changement.lister,
      permission: 'fournisseur.listerChangement',
    },

    {
      domaine: 'garanties-financières',
      type: 'dépôt',
      label: 'Garanties financières à valider',
      url: Routes.GarantiesFinancières.dépôt.lister({
        appelOffre: userFilters?.appelOffre,
        technologie: userFilters?.technologie,
      }),
      permission: 'garantiesFinancières.dépôt.lister',
    },

    {
      domaine: 'installateur',
      label: 'Installateur',
      url: Routes.Installation.changement.installateur.lister,
      permission: 'installation.installateur.listerChangement',
    },

    {
      domaine: 'natureDeLExploitation',
      label: "Nature de l'exploitation",
      url: Routes.NatureDeLExploitation.changement.lister,
      permission: 'natureDeLExploitation.listerChangement',
    },

    {
      domaine: 'nomProjet',
      label: 'Nom du projet',
      url: Routes.Lauréat.changement.nomProjet.lister,
      permission: 'nomProjet.listerChangement',
    },

    {
      domaine: 'producteur',
      label: 'Producteur',
      url: Routes.Producteur.changement.lister,
      permission: 'producteur.listerChangement',
    },

    {
      domaine: 'garanties-financières',
      type: 'projetEnAttente',
      label: 'Projets sans garanties financières',
      url: Routes.GarantiesFinancières.enAttente.lister({
        statutProjet: 'actif',
        appelOffre: userFilters?.appelOffre,
        technologie: userFilters?.technologie,
      }),
      permission: 'garantiesFinancières.enAttente.lister',
    },

    {
      domaine: 'puissance',
      label: 'Puissance',
      url: Routes.Puissance.changement.lister({
        statut: ['demandé'],
        autorite: autorité,
        appelOffre: userFilters?.appelOffre,
        technologie: userFilters?.technologie,
      }),
      permission: 'puissance.listerChangement',
    },
    {
      domaine: 'recours',
      label: 'Recours',
      url: Routes.Recours.lister({
        statut: ['demandé', 'en-instruction'],
        appelOffre: userFilters?.appelOffre,
        technologie: userFilters?.technologie,
      }),
      permission: 'recours.consulter.liste',
    },
    {
      domaine: 'représentantLégal',
      label: 'Représentant légal',
      url: Routes.ReprésentantLégal.changement.lister({
        statut: ['demandé'],
        appelOffre: userFilters?.appelOffre,
        technologie: userFilters?.technologie,
      }),
      permission: 'représentantLégal.listerChangement',
    },
  ];

  return type
    ? demandesOrderedByLabel.filter(
        (item) =>
          item.domaine === 'garanties-financières' &&
          item.type === type &&
          keys.includes(item.domaine),
      )
    : demandesOrderedByLabel.filter((item) => keys.includes(item.domaine));
};
