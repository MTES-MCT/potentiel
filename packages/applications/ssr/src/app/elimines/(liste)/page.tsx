import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { mapToPlainObject } from '@potentiel-domain/core';
import type { Éliminé } from '@potentiel-domain/projet';

import { commonParamsSchema, getPageFilters } from '@/app/_helpers/getPageFilters';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { projectListLegendSymbols } from '@/components/molecules/projet/liste/ProjectListLegendAndSymbols';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { ÉliminéListPage } from './ÉliminéList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Projets éliminés' };

const paramsSchema = commonParamsSchema.pick({ appelOffre: true, typeActionnariat: true }).extend({
  page: z.coerce.number().int().optional().default(1),
  periode: z.string().optional(),
  famille: z.string().optional(),
  search: z.string().optional(),
});

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, periode, famille, search, typeActionnariat } =
        paramsSchema.parse(searchParams);

      const éliminés = await mediator.send<Éliminé.ListerÉliminéQuery>({
        type: 'Éliminé.Query.ListerÉliminé',
        data: {
          utilisateur: utilisateur.identifiantUtilisateur.email,
          appelOffre,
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

      const appelOffres = await mediator.send<AppelOffre.ListerAppelOffreQuery>({
        type: 'AppelOffre.Query.ListerAppelOffre',
        data: {},
      });

      const appelOffresFiltré = appelOffres.items.find((a) => appelOffre?.includes(a.id));

      const périodeFiltrée = appelOffresFiltré?.periodes.find((p) => p.id === periode);

      const périodeOptions =
        appelOffresFiltré?.periodes.map((p) => ({ label: p.title, value: p.id })) ?? [];

      const familleOptions =
        périodeFiltrée?.familles.map((f) => ({ label: f.title, value: f.id })) ?? [];

      const { typeActionnariat: typeActionnariatFilter } = await getPageFilters({ appelOffre });

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: `Appel d'offres`,
          searchParamKey: 'appelOffre',
          options: appelOffres.items.map((appelOffre) => ({
            label: appelOffre.id,
            value: appelOffre.id,
          })),
          multiple: true,
          affects: ['periode', 'famille'],
        },
        {
          label: 'Période',
          searchParamKey: 'periode',
          options: périodeOptions,
          affects: ['famille'],
        },
        {
          label: 'Famille',
          searchParamKey: 'famille',
          options: familleOptions,
        },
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
