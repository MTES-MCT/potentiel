import type { FC } from 'react';

import { Routes } from '@potentiel-applications/routes';
import type { PlainType } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';
import type { GestionnaireRéseau } from '@potentiel-domain/reseau';

import { Link } from '@/components/atoms/LinkNoPrefetch';
import { ListPageTemplate } from '@/components/templates/ListPage.template';
import { mapToPagination } from '@/utils/pagination';
import { GestionnaireRéseauListItem } from './GestionnaireRéseauListItem';

export type GestionnaireAvecNombreDeRaccordement =
  GestionnaireRéseau.ConsulterGestionnaireRéseauReadModel &
    Lauréat.Raccordement.ConsulterNombreDeRaccordementReadModel;

export type GestionnaireRéseauListPageProps = PlainType<
  Omit<GestionnaireRéseau.ListerGestionnaireRéseauReadModel, 'items'> & {
    items: ReadonlyArray<GestionnaireAvecNombreDeRaccordement>;
  }
>;

export const GestionnaireRéseauListPage: FC<GestionnaireRéseauListPageProps> = ({
  items: gestionnaireRéseaux,
  range,
  total,
}) => {
  const { currentPage, itemsPerPage } = mapToPagination(range);

  return (
    <ListPageTemplate
      heading="Gestionnaires réseaux"
      actions={
        <Link href={Routes.Gestionnaire.ajouter} className="w-fit fr-link fr-link--icon-right mb-6">
          Ajouter un gestionnaire
        </Link>
      }
      items={gestionnaireRéseaux.map((gestionnaireRéseaux) => ({
        ...gestionnaireRéseaux,
        key: gestionnaireRéseaux.identifiantGestionnaireRéseau.codeEIC,
      }))}
      currentPage={currentPage}
      totalItems={total}
      itemsPerPage={itemsPerPage}
      ItemComponent={GestionnaireRéseauListItem}
      filters={[]}
      search={{ label: 'Recherche par raison sociale', params: 'raisonSociale' }}
    />
  );
};
