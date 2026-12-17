import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import type { IdentifiantParameter } from '@/utils/identifiantParameter';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToRangeOptions, paginationSchema } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getAppelOffresIdFiltrés } from '../_helpers/getAppelOffresIdFiltrés';
import { commonParamsSchema, getPageFilters } from '../_helpers/getPageFilters';
import { TâcheListPage } from './TâcheList.page';

const searchParamsSchema = commonParamsSchema.pick({ appelOffre: true }).extend({
  page: paginationSchema,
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
      const { page, appelOffre, catégorieTâche, nomProjet } =
        searchParamsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const tâches = await mediator.send<Lauréat.Tâche.ListerTâchesQuery>({
        type: 'Tâche.Query.ListerTâches',
        data: {
          range: mapToRangeOptions({
            currentPage: page,
          }),
          email: utilisateur.identifiantUtilisateur.email,
          appelOffre: appelOffresFiltrés,
          catégorieTâche,
          nomProjet,
        },
      });

      const { appelOffre: appelOffreFilter } = await getPageFilters({ appelOffre });

      const filters: ListFilterItem<SearchParams>[] = [
        appelOffreFilter,
        {
          label: `Catégorie`,
          searchParamKey: 'catégorieTâche',
          options: Object.entries(catégoriesTâchesFilters).map(([value, label]) => ({
            value,
            label,
          })),
        },
      ];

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
