import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { AppelOffre } from '@potentiel-domain/appel-offre';
import { mapToPlainObject } from '@potentiel-domain/core';
import { Lauréat } from '@potentiel-domain/projet';

import {
  getTechnologieTypeLabel,
  optionalStringArray,
  transformToOptionalEnumArray,
} from '@/app/_helpers';
import { getAppelOffresFiltrés } from '@/app/_helpers/getAppelOffresFiltrés';
import { getAppelOffresParCycle } from '@/app/_helpers/getAppelOffresParCycle';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ChangementActionnaireListPage,
  type ChangementActionnaireListPageProps,
} from './ChangementActionnaireList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: "Changements d'actionnaire" };

const paramsSchema = z.object({
  page: z.coerce.number().int().optional().default(1),
  nomProjet: z.string().optional(),
  appelOffre: optionalStringArray,
  statut: transformToOptionalEnumArray(
    z.enum(Lauréat.Actionnaire.StatutChangementActionnaire.statuts),
  ),
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
});

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, nomProjet, appelOffre, statut, technologie } = paramsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();

      const appelOffresFiltrés = getAppelOffresFiltrés(appelOffresRegroupés, appelOffre);

      const appelOffresOptions = [...AppelOffre.cycles, ...appelOffresRegroupés.total];

      const changements = await mediator.send<Lauréat.Actionnaire.ListerChangementActionnaireQuery>(
        {
          type: 'Lauréat.Actionnaire.Query.ListerChangementActionnaire',
          data: {
            utilisateur: utilisateur.identifiantUtilisateur.email,
            range: mapToRangeOptions({
              currentPage: page,
              itemsPerPage: 10,
            }),
            statut: statut?.length
              ? statut.map(
                  (s) =>
                    Lauréat.Actionnaire.StatutChangementActionnaire.convertirEnValueType(s).statut,
                )
              : undefined,
            appelOffre: appelOffresFiltrés,
            nomProjet,
            technologie,
          },
        },
      );

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: 'Statut',
          searchParamKey: 'statut',
          options: Lauréat.Actionnaire.StatutChangementActionnaire.statuts
            .toSorted((a, b) => a.localeCompare(b))
            .map((statut) => ({
              label: statut.replace('-', ' ').toLocaleLowerCase(),
              value: statut,
            })),
        },
        {
          label: `Appel d'offres`,
          searchParamKey: 'appelOffre',
          options: appelOffresOptions.map((appelOffre) => ({
            label: appelOffre,
            value: appelOffre,
          })),
          multiple: { search: true, selectAll: true },
        },
        {
          label: 'Technologie',
          searchParamKey: 'technologie',
          options: AppelOffre.technologies.map((technologie) => ({
            label: getTechnologieTypeLabel(technologie),
            value: technologie,
          })),
          multiple: true,
        },
      ];

      return <ChangementActionnaireListPage list={mapToListProps(changements)} filters={filters} />;
    }),
  );
}

const mapToListProps = (
  readModel: Lauréat.Actionnaire.ListerChangementActionnaireReadModel,
): ChangementActionnaireListPageProps['list'] => {
  const pagination = mapToPagination(readModel.range);

  return {
    items: readModel.items.map((item) => ({
      identifiantProjet: mapToPlainObject(item.identifiantProjet),
      nomProjet: item.nomProjet,
      statut: mapToPlainObject(item.statut),
      miseÀJourLe: mapToPlainObject(item.miseÀJourLe),
      demandéLe: mapToPlainObject(item.demandéLe),
      nouvelActionnaire: item.nouvelActionnaire,
      autoritéCompétente: item.autoritéCompétente && mapToPlainObject(item.autoritéCompétente),
    })),
    pagination,
    total: readModel.total,
  };
};
