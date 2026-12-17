import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import z from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import { Candidature } from '@potentiel-domain/projet';

import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import { commonParamsSchema, getPageFilters } from '@/app/_helpers/getPageFilters';
import { candidatureListLegendSymbols } from '@/components/molecules/candidature/CandidatureListLegendAndSymbols';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions, paginationSchema } from '@/utils/pagination';
import { CandidatureListPage } from './CandidatureList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Candidatures' };

const candidatureEnum = Candidature.StatutCandidature.statuts;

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
    statut: z.enum(candidatureEnum).optional(),
    notifie: z
      .enum(['notifie', 'a-notifier'])
      .transform((val) => (val === 'notifie' ? true : val === 'a-notifier' ? false : undefined))
      .optional(),
  });

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () => {
    const { page, appelOffre, famille, search, periode, statut, notifie, typeActionnariat } =
      paramsSchema.parse(searchParams);

    const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

    const candidatures = await mediator.send<Candidature.ListerCandidaturesQuery>({
      type: 'Candidature.Query.ListerCandidatures',
      data: {
        range: mapToRangeOptions({
          currentPage: page,
          itemsPerPage: 10,
        }),
        search,
        appelOffre: appelOffresFiltrés,
        période: periode,
        famille,
        statut,
        typeActionnariat,
        estNotifiée: notifie,
      },
    });

    const {
      appelOffre: appelOffreFilter,
      periode: périodeFilter,
      famille: familleFilter,
      typeActionnariat: typeActionnariatFilter,
    } = await getPageFilters({ appelOffre, periode });

    const filters: ListFilterItem<SearchParams>[] = [
      {
        label: 'Statut de la candidature',
        searchParamKey: 'statut',
        options: candidatureEnum.map((statut) => ({
          label: statut.toLocaleUpperCase(),
          value: statut,
        })),
      },
      {
        label: 'Statut de la notification',
        searchParamKey: 'notifie',
        options: [
          { label: 'Notifié', value: 'notifie' },
          { label: 'À notifier', value: 'a-notifier' },
        ],
      },
      appelOffreFilter,
      périodeFilter,
      familleFilter,
      typeActionnariatFilter,
    ];

    return (
      <CandidatureListPage
        list={{
          items: candidatures.items.map(mapToPlainObject),
          ...mapToPagination(candidatures.range),
          totalItems: candidatures.total,
        }}
        filters={filters}
        legend={{
          symbols: candidatureListLegendSymbols,
        }}
        actions={[]}
      />
    );
  });
}
