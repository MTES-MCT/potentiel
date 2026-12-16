import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import { Lauréat } from '@potentiel-domain/projet';

import { transformToOptionalEnumArray } from '@/app/_helpers';
import { getAppelOffresFiltrés } from '@/app/_helpers/getAppelOffresFiltrés';
import { getAppelOffresParCycle } from '@/app/_helpers/getAppelOffresParCycle';
import { commonParamsSchema, getFiltres } from '@/app/_helpers/getFiltres';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ChangementReprésentantLégalListPage,
  type ChangementReprésentantLégalListPageProps,
} from './ChangementReprésentantLégalList.page';

type PageProps = {
  searchParams?: Promise<Record<ReprésentantLégalSearchParams, string>>;
};

export const metadata: Metadata = { title: 'Changements de représentant légal' };

const paramsSchema = commonParamsSchema.pick({ appelOffre: true, technologie: true }).extend({
  page: z.coerce.number().int().optional().default(1),
  nomProjet: z.string().optional(),
  statut: transformToOptionalEnumArray(
    z.enum(Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.statuts),
  ),
});

export type ReprésentantLégalSearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, nomProjet, appelOffre, statut, technologie } = paramsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();

      const appelOffresFiltrés = getAppelOffresFiltrés(appelOffresRegroupés, appelOffre);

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

      const { appelOffre: appelOffreFilter, technologie: technologieFilter } = await getFiltres({
        appelOffre,
      });

      const filters: ListFilterItem<ReprésentantLégalSearchParams>[] = [
        {
          label: 'Statut',
          searchParamKey: 'statut',
          options: Lauréat.ReprésentantLégal.StatutChangementReprésentantLégal.statuts
            .toSorted((a, b) => a.localeCompare(b))
            .map((statut) => ({
              label: statut.replace('-', ' ').toLocaleLowerCase(),
              value: statut,
            })),
        },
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
