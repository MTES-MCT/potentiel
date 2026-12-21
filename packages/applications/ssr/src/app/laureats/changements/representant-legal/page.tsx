import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import { Lauréat } from '@potentiel-domain/projet';

import {
  commonParamsSchema,
  getPageFilters,
  getStatutDemandeFilter,
  transformToOptionalEnumArray,
} from '@/app/_helpers';
import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { getStatutDemandeLabel } from '@/components/organisms/demande/StatutDemandeBadge';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ChangementReprésentantLégalListPage,
  type ChangementReprésentantLégalListPageProps,
} from './ChangementReprésentantLégalList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Changements de représentant légal' };

const statutEnum = Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.statuts;

const paramsSchema = commonParamsSchema
  .pick({ page: true, appelOffre: true, technologie: true })
  .extend({
    nomProjet: z.string().optional(),
    statut: transformToOptionalEnumArray(z.enum(statutEnum)),
  });

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, nomProjet, appelOffre, statut, technologie } = paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const changements =
        await mediator.send<Lauréat.ReprésentantLégal.ListerChangementReprésentantLégalQuery>({
          type: 'Lauréat.ReprésentantLégal.Query.ListerChangementReprésentantLégal',
          data: {
            utilisateur: utilisateur.identifiantUtilisateur.email,
            range: mapToRangeOptions({
              currentPage: page,
              itemsPerPage: 10,
            }),
            statut: statut?.length
              ? statut.map(
                  (s) =>
                    Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.convertirEnValueType(
                      s,
                    ).statut,
                )
              : undefined,
            appelOffre: appelOffresFiltrés,
            nomProjet,
            technologie,
          },
        });

      const { appelOffre: appelOffreFilter, technologie: technologieFilter } = await getPageFilters(
        {
          appelOffre,
        },
      );

      const statutFilter = getStatutDemandeFilter(statutEnum, getStatutDemandeLabel);

      const filters: ListFilterItem<SearchParams>[] = [
        statutFilter,
        appelOffreFilter,
        technologieFilter,
      ];

      return (
        <ChangementReprésentantLégalListPage list={mapToListProps(changements)} filters={filters} />
      );
    }),
  );
}

const mapToListProps = (
  readModel: Lauréat.ReprésentantLégal.ListerChangementReprésentantLégalReadModel,
): ChangementReprésentantLégalListPageProps['list'] => {
  const pagination = mapToPagination(readModel.range);

  return {
    items: readModel.items.map((item) => ({
      identifiantProjet: mapToPlainObject(item.identifiantProjet),
      demandéLe: mapToPlainObject(item.demandéLe),
      nomProjet: item.nomProjet,
      statut: mapToPlainObject(item.statut),
      miseÀJourLe: mapToPlainObject(item.miseÀJourLe),
      autoritéCompétente: item.autoritéCompétente
        ? mapToPlainObject(item.autoritéCompétente)
        : undefined,
    })),
    pagination,
    total: readModel.total,
  };
};
