import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { Routes } from '@potentiel-applications/routes';
import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';

import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import { commonParamsSchema, getPageFilters } from '@/app/_helpers/getPageFilters';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { projectListLegendSymbols } from '@/components/molecules/projet/liste/ProjectListLegendAndSymbols';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions, paginationSchema } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { LauréatListPage, type LauréatListPageProps } from './LauréatList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Projets lauréats' };

const paramsSchema = commonParamsSchema
  .pick({
    appelOffre: true,
    statutProjet: true,
    PPA: true,
    typeActionnariat: true,
    famille: true,
    periode: true,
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
      const { page, search, appelOffre, periode, famille, statutProjet, typeActionnariat, PPA } =
        paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const lauréats = await mediator.send<Lauréat.ListerLauréatQuery>({
        type: 'Lauréat.Query.ListerLauréat',
        data: {
          utilisateur: utilisateur.identifiantUtilisateur.email,
          search,
          appelOffre: appelOffresFiltrés,
          periode,
          famille,
          statut: statutProjet,
          typeActionnariat,
          estPartiEnPPA: PPA,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
        },
      });

      const {
        statutProjet: statutProjetFilter,
        PPA: PPAFilter,
        typeActionnariat: typeActionnariatFilter,
        periode: périodeFilter,
        famille: familleFilter,
        appelOffre: appelOffreFilter,
      } = await getPageFilters({ appelOffre, periode });

      const filters: ListFilterItem<SearchParams>[] = [
        statutProjetFilter,
        appelOffreFilter,
        périodeFilter,
        familleFilter,
        typeActionnariatFilter,
        PPAFilter,
      ];

      const actions: LauréatListPageProps['actions'] =
        utilisateur.rôle.aLaPermission('période.consulterSynthèse') &&
        appelOffre?.length === 1 &&
        periode &&
        lauréats.total > 0
          ? [
              {
                label: `Télécharger la synthèse des lauréats de la période`,
                href: Routes.Période.exporterSynthèsePériode({
                  appelOffre: appelOffre[0],
                  periode,
                  type: 'laureat',
                }),
                type: 'download-document',
              },
            ]
          : [];

      return (
        <LauréatListPage
          list={{
            items: lauréats.items.map(mapToPlainObject),
            ...mapToPagination(lauréats.range),
            totalItems: lauréats.total,
          }}
          filters={filters}
          legend={{
            symbols: projectListLegendSymbols,
          }}
          actions={actions}
        />
      );
    }),
  );
}
