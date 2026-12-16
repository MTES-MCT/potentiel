import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';

import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import { commonParamsSchema, getPageFilters } from '@/app/_helpers/getPageFilters';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions, paginationSchema } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ChangementDispositifDeStockageListPage,
  type ChangementDispositifDeStockageListPageProps,
} from './ChangementDispositifDeStockageList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Changements de dispositif de stockage' };

const paramsSchema = commonParamsSchema.pick({ appelOffre: true }).extend({
  page: paginationSchema,
  nomProjet: z.string().optional(),
});

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, nomProjet, appelOffre } = paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const changements =
        await mediator.send<Lauréat.Installation.ListerChangementDispositifDeStockageQuery>({
          type: 'Lauréat.Installation.Query.ListerChangementDispositifDeStockage',
          data: {
            utilisateur: utilisateur.identifiantUtilisateur.email,
            range: mapToRangeOptions({
              currentPage: page,
              itemsPerPage: 10,
            }),
            appelOffre: appelOffresFiltrés,
            nomProjet,
          },
        });

      const { appelOffre: appelOffreFilter } = await getPageFilters({ appelOffre });

      const filters: ListFilterItem<SearchParams>[] = [appelOffreFilter];

      return (
        <ChangementDispositifDeStockageListPage
          list={mapToListProps(changements)}
          filters={filters}
        />
      );
    }),
  );
}

const mapToListProps = (
  changements: Lauréat.Installation.ListerChangementDispositifDeStockageReadModel,
): ChangementDispositifDeStockageListPageProps['list'] => {
  const pagination = mapToPagination(changements.range);

  return {
    items: changements.items.map((item) => ({
      identifiantProjet: mapToPlainObject(item.identifiantProjet),
      nomProjet: item.nomProjet,
      enregistréLe: mapToPlainObject(item.enregistréLe),
      dispositifDeStockage: mapToPlainObject(item.dispositifDeStockage),
    })),
    pagination,
    total: changements.total,
  };
};
