import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { Lauréat } from '@potentiel-domain/projet';
import type { UserFiltersType } from '@potentiel-domain/utilisateur';

import { getDemandesLinks } from '@/components/organisms/header/UserBasedRoleNavigation/getDemandesLinks';
import { DemandeTile, type DemandeTileProps } from './DemandeTile';

export type DétailsDemandes = {
  domain: AppelOffre.DomainesConcernésParMiseÀJourAvecInstruction;
  total: number;
  new: number;
};

type NombreGarantiesFinancièresÀInstruire =
  Lauréat.GarantiesFinancières.ConsulterNombreDeGarantiesFinancièresÀInstruireReadModel;

export type DemandesDétailsProps = {
  autorité: 'dgec' | 'dreal';
  demandes: DétailsDemandes[];
  garantiesFinancières?: NombreGarantiesFinancièresÀInstruire;
  userFilters?: UserFiltersType;
};

export const DemandesDétails = ({
  autorité,
  demandes,
  garantiesFinancières,
  userFilters,
}: DemandesDétailsProps) => (
  <div className="flex flex-col gap-4">
    <div className="italic text-sm">
      Une demande récente est une demande datant de moins d'un mois.
    </div>
    <div className="flex flex-row flex-wrap md:justify-start justify-center gap-2">
      {demandes.map(({ domain, total, new: newCount }) => (
        <DemandeTile
          key={domain}
          titre={mapDomaineToLabel[domain]}
          ariaLabel={`Voir les demandes de ${mapDomaineToLabel[domain]}`}
          href={
            getDemandesLinks({ estPorteur: false, autorité, keys: [domain], userFilters })[0]?.url
          }
          total={total}
          new={newCount}
        />
      ))}
      {garantiesFinancières &&
        garantiesFinancièresTiles.map(({ key, titre, ariaLabel, typeDemande }) => (
          <DemandeTile
            key={key}
            titre={titre}
            ariaLabel={ariaLabel}
            typeDemande={typeDemande}
            total={garantiesFinancières[key].total}
            new={garantiesFinancières[key].new}
            href={
              getDemandesLinks({
                estPorteur: false,
                autorité,
                keys: ['garanties-financières'],
                type: key,
                userFilters,
              })[0]?.url
            }
          />
        ))}
    </div>
  </div>
);

const mapDomaineToLabel: Record<AppelOffre.DomainesConcernésParMiseÀJourAvecInstruction, string> = {
  actionnaire: 'Actionnaire',
  représentantLégal: 'Représentant légal',
  abandon: 'Abandon',
  puissance: 'Puissance',
  délai: 'Délai',
  recours: 'Recours',
};

type GarantiesFinancièresTile = Omit<DemandeTileProps, 'total' | 'new' | 'href'> & {
  key: keyof NombreGarantiesFinancièresÀInstruire;
};

const garantiesFinancièresTiles: GarantiesFinancièresTile[] = [
  {
    key: 'dépôt',
    titre: 'Garanties financières à valider',
    ariaLabel: 'Voir les garanties financières à valider',
    typeDemande: 'dépôt',
  },
  {
    key: 'demandeMainlevée',
    titre: 'Demandes de mainlevée',
    ariaLabel: 'Voir les demandes de mainlevée',
  },
  {
    key: 'projetEnAttente',
    titre: 'Projets sans garanties financières',
    ariaLabel: 'Voir les projets sans garanties financières',
    typeDemande: 'projet',
  },
];
