import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Éliminé } from '@potentiel-domain/projet';

import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import { commonParamsSchema, getPageFilters } from '@/app/_helpers/getPageFilters';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { projectListLegendSymbols } from '@/components/molecules/projet/liste/ProjectListLegendAndSymbols';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions, paginationSchema } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { ÉliminéListPage } from './ÉliminéList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Projets éliminés' };

const paramsSchema = commonParamsSchema
  .pick({
    appelOffre: true,
    typeActionnariat: true,
    periode: true,
    famille: true,
  })
  .extend({
    page: paginationSchema,
    search: z.string().optional(),
  });

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, periode, famille, search, typeActionnariat } =
        paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const éliminés = await mediator.send<Éliminé.ListerÉliminéQuery>({
        type: 'Éliminé.Query.ListerÉliminé',
        data: {
          utilisateur: utilisateur.identifiantUtilisateur.email,
          appelOffre: appelOffresFiltrés,
          periode,
          famille,
          search,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
          typeActionnariat,
        },
      });

      const {
        appelOffre: appelOffreFilter,
        periode: périodeFilter,
        famille: familleFilter,
        typeActionnariat: typeActionnariatFilter,
      } = await getPageFilters({ appelOffre, periode });

      const filters: ListFilterItem<SearchParams>[] = [
        appelOffreFilter,
        périodeFilter,
        familleFilter,
        typeActionnariatFilter,
      ];

      return (
        <ÉliminéListPage
          list={{
            items: éliminés.items.map(mapToPlainObject),
            ...mapToPagination(éliminés.range),
            totalItems: éliminés.total,
          }}
          filters={filters}
          legend={{
            symbols: projectListLegendSymbols,
          }}
          actions={[]}
        />
      );
    }),
  );
}
