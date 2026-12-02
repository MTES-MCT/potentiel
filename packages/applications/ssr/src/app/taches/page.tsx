import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { RedirectType, redirect } from 'next/navigation';
import { z } from 'zod';

import { Routes } from '@potentiel-applications/routes';
import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import type { IdentifiantParameter } from '@/utils/identifiantParameter';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getAppelOffresParCycle } from '../_helpers/getAppelOffresParCycle';
import { optionalStringArray } from '../_helpers/optionalStringArray';
import { TâcheListPage } from './TâcheList.page';

const searchParamsSchema = z.object({
  page: z.coerce.number().default(1),
  appelOffre: optionalStringArray,
  cycle: z.enum(['CRE4', 'PPE2']).optional(),
  catégorieTâche: z.string().optional(),
  nomProjet: z.string().optional(),
});

type SearchParams = keyof z.infer<typeof searchParamsSchema>;

type PageProps = {
  searchParams?: Promise<Partial<Record<SearchParams, string>>>;
};

export const metadata: Metadata = {
  title: 'Liste des tâches',
};

const catégoriesTâchesFilters = {
  abandon: "Demandes d'abandon",
  'garanties-financières': 'Garanties financières',
  raccordement: 'Raccordements',
  producteur: 'Producteur',
};

export default async function Page(props: IdentifiantParameter & PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, cycle, catégorieTâche, nomProjet } =
        searchParamsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();
      const appelOffresFiltrésParCycle = cycle
        ? appelOffresRegroupés[cycle]
        : appelOffresRegroupés.total;

      const tâches = await mediator.send<Lauréat.Tâche.ListerTâchesQuery>({
        type: 'Tâche.Query.ListerTâches',
        data: {
          range: mapToRangeOptions({
            currentPage: page,
          }),
          email: utilisateur.identifiantUtilisateur.email,
          appelOffre: appelOffre ? appelOffre : appelOffresFiltrésParCycle,
          catégorieTâche,
          nomProjet,
        },
      });

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: "Cycle d'appels d'offres",
          searchParamKey: 'cycle',
          options: [
            { label: 'PPE2', value: 'PPE2' },
            { label: 'CRE4', value: 'CRE4' },
          ],
        },
        {
          label: `Appel d'offres`,
          searchParamKey: 'appelOffre',
          options: appelOffresFiltrésParCycle.map((appelOffre) => ({
            label: appelOffre,
            value: appelOffre,
          })),
          multiple: true,
        },
        {
          label: `Catégorie`,
          searchParamKey: 'catégorieTâche',
          options: Object.entries(catégoriesTâchesFilters).map(([value, label]) => ({
            value,
            label,
          })),
        },
      ];

      // on retire le searchParam "appelOffre" si l'AO ne fait pas partie du cycle passé en searchParam
      if (
        appelOffre?.length &&
        cycle &&
        !appelOffresFiltrésParCycle.find((ao) => appelOffre.includes(ao))
      ) {
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.delete('appelOffre');
        redirect(`${Routes.Tache.lister}?${newSearchParams}`, RedirectType.replace);
      }

      return (
        <TâcheListPage
          list={mapToPlainObject(tâches)}
          filters={filters}
          search={{ label: 'Rechercher par nom de projet', params: 'nomProjet' }}
        />
      );
    }),
  );
}
