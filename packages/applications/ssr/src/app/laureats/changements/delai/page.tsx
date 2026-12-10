import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { RedirectType, redirect } from 'next/navigation';
import { z } from 'zod';

import { Routes } from '@potentiel-applications/routes';
import { AppelOffre } from '@potentiel-domain/appel-offre';
import { mapToPlainObject } from '@potentiel-domain/core';
import { Lauréat } from '@potentiel-domain/projet';

import {
  getAutoritéCompétenteLabel,
  getTechnologieTypeLabel,
  optionalStringArray,
  transformToOptionalEnumArray,
} from '@/app/_helpers';
import { getAppelOffresParCycle } from '@/app/_helpers/getAppelOffresParCycle';
import {
  DemandeDélaiListPage,
  type DemandeDélaiListPageProps,
} from '@/app/laureats/changements/delai/DemandeDélaiList.page';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getMotifDemandeDélaiLabel } from '../../[identifiant]/delai/_helpers/getMotifDemandeDélaiLabel';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Demandes de délai' };

const paramsSchema = z.object({
  page: z.coerce.number().int().optional().default(1),
  nomProjet: z.string().optional(),
  appelOffre: optionalStringArray,
  statut: transformToOptionalEnumArray(z.enum(Lauréat.Délai.StatutDemandeDélai.statuts)),
  autorite: z.enum(Lauréat.Délai.AutoritéCompétente.autoritésCompétentes).optional(),
  motif: z.enum(Lauréat.Délai.MotifDemandeDélai.motifs).optional(),
  cycle: transformToOptionalEnumArray(z.enum(AppelOffre.cycles)),
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
});

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, nomProjet, appelOffre, statut, autorite, motif, cycle, technologie } =
        paramsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();
      const appelOffresFiltrésParCycle = cycle
        ? cycle.flatMap((c) => appelOffresRegroupés[c])
        : appelOffresRegroupés.total;

      const changements = await mediator.send<Lauréat.Délai.ListerDemandeDélaiQuery>({
        type: 'Lauréat.Délai.Query.ListerDemandeDélai',
        data: {
          utilisateur: utilisateur.identifiantUtilisateur.email,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
          statuts: statut?.length
            ? statut.map((s) => Lauréat.Délai.StatutDemandeDélai.convertirEnValueType(s).statut)
            : undefined,
          appelOffre: appelOffre ? appelOffre : appelOffresFiltrésParCycle,
          nomProjet,
          autoritéCompétente: autorite,
          motif,
          technologie,
        },
      });

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: 'Statut',
          searchParamKey: 'statut',
          multiple: { selectAll: true },
          options: Lauréat.Délai.StatutDemandeDélai.statuts
            .toSorted((a, b) => a.localeCompare(b))
            .map((statut) => ({
              label: statut.replace('-', ' ').toLocaleLowerCase(),
              value: statut,
            })),
        },
        {
          label: "Cycle d'appels d'offres",
          searchParamKey: 'cycle',
          options: [
            { label: 'PPE2', value: 'PPE2' },
            { label: 'CRE4', value: 'CRE4' },
          ],
          multiple: true,
        },
        {
          label: `Appel d'offres`,
          searchParamKey: 'appelOffre',
          options: appelOffresFiltrésParCycle.map((appelOffre) => ({
            label: appelOffre,
            value: appelOffre,
          })),
          multiple: { search: true, selectAll: true },
        },
        {
          label: 'Autorité compétente',
          searchParamKey: 'autorite',
          options: Lauréat.Délai.AutoritéCompétente.autoritésCompétentes.map((autorité) => ({
            label: getAutoritéCompétenteLabel(autorité),
            value: autorité,
          })),
        },
        {
          label: 'Motif de la demande',
          searchParamKey: 'motif',
          options: Lauréat.Délai.MotifDemandeDélai.motifs.map((motif) => ({
            label: getMotifDemandeDélaiLabel(motif),
            value: motif,
          })),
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

      // on retire le searchParam "appelOffre" si l'AO ne fait pas partie du cycle passé en searchParam
      if (
        appelOffre?.length &&
        cycle &&
        !appelOffresFiltrésParCycle.find((ao) => appelOffre.includes(ao))
      ) {
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.delete('appelOffre');
        redirect(`${Routes.Délai.lister()}?${newSearchParams}`, RedirectType.replace);
      }

      return <DemandeDélaiListPage list={mapToListProps(changements)} filters={filters} />;
    }),
  );
}

const mapToListProps = (
  changements: Lauréat.Délai.ListerDemandeDélaiReadModel,
): DemandeDélaiListPageProps['list'] => ({
  items: changements.items.map(
    ({
      identifiantProjet,
      nomProjet,
      statut,
      miseÀJourLe,
      demandéLe,
      nombreDeMois,
      autoritéCompétente,
      motif,
    }) => ({
      identifiantProjet: mapToPlainObject(identifiantProjet),
      nomProjet,
      statut: mapToPlainObject(statut),
      miseÀJourLe: mapToPlainObject(miseÀJourLe),
      demandéLe: mapToPlainObject(demandéLe),
      nombreDeMois,
      autoritéCompétente: mapToPlainObject(autoritéCompétente),
      motif,
    }),
  ),
  pagination: mapToPagination(changements.range),
  total: changements.total,
});
