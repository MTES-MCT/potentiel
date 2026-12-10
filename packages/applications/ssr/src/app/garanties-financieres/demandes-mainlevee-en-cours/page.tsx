import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { RedirectType, redirect } from 'next/navigation';
import z from 'zod';

import { Routes } from '@potentiel-applications/routes';
import { AppelOffre } from '@potentiel-domain/appel-offre';
import { Lauréat } from '@potentiel-domain/projet';

import { getTechnologieTypeLabel, transformToOptionalEnumArray } from '@/app/_helpers';
import { getAppelOffresParCycle } from '@/app/_helpers/getAppelOffresParCycle';
import { optionalStringArray } from '@/app/_helpers/optionalStringArray';
import { getMotifMainlevéeLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getMotifMainlevéeLabel';
import { getStatutMainlevéeLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/statutMainlevéeLabels';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ListeDemandeMainlevéePage,
  type ListeDemandeMainlevéeProps,
} from './ListeDemandeMainlevée.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = {
  title: 'Demandes de mainlevée des garanties financières',
};

const paramsSchema = z.object({
  page: z.coerce.number().int().optional().default(1),
  appelOffre: optionalStringArray,
  statut: transformToOptionalEnumArray(
    z.enum(Lauréat.GarantiesFinancières.StatutMainlevéeGarantiesFinancières.statuts),
  ),
  motif: z.enum(Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.motifs).optional(),
  cycle: transformToOptionalEnumArray(z.enum(AppelOffre.cycles)),
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
});

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, motif, statut, cycle, technologie } =
        paramsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();
      const appelOffresFiltrésParCycle = cycle
        ? cycle.flatMap((c) => appelOffresRegroupés[c])
        : appelOffresRegroupés.total;

      const demandeMainlevéeDesGarantiesFinancières =
        await mediator.send<Lauréat.GarantiesFinancières.ListerMainlevéesQuery>({
          type: 'Lauréat.GarantiesFinancières.Query.ListerMainlevées',
          data: {
            identifiantUtilisateur: utilisateur.identifiantUtilisateur.email,
            appelOffre: appelOffre ? appelOffre : appelOffresFiltrésParCycle,
            technologie,
            motif: motif
              ? Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.convertirEnValueType(
                  motif,
                ).motif
              : undefined,
            statut: statut?.length
              ? statut.map(
                  (s) =>
                    Lauréat.GarantiesFinancières.StatutMainlevéeGarantiesFinancières.convertirEnValueType(
                      s,
                    ).statut,
                )
              : undefined,
            range: mapToRangeOptions({
              currentPage: page,
              itemsPerPage: 10,
            }),
          },
        });

      const motifMainlevée = Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.motifs;

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: 'Statut de mainlevée',
          searchParamKey: 'statut',
          multiple: true,
          options: Lauréat.GarantiesFinancières.StatutMainlevéeGarantiesFinancières.statuts
            .toSorted((a, b) => a.localeCompare(b))
            .map((statut) => ({
              label: getStatutMainlevéeLabel(statut),
              value: statut,
            })),
        },
        {
          label: 'Motif de mainlevée',
          searchParamKey: 'motif',
          options: motifMainlevée.map((motif) => ({
            label: getMotifMainlevéeLabel(motif),
            value: motif,
          })),
        },
        {
          label: "Cycle d'appels d'offres",
          searchParamKey: 'cycle',
          options: [
            { label: 'PPE2', value: 'PPE2' },
            { label: 'CRE4', value: 'CRE4' },
          ],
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
        redirect(
          `${Routes.GarantiesFinancières.demandeMainlevée.lister()}?${newSearchParams}`,
          RedirectType.replace,
        );
      }

      return (
        <ListeDemandeMainlevéePage
          list={mapToListProps(demandeMainlevéeDesGarantiesFinancières)}
          filters={filters}
        />
      );
    }),
  );
}

const mapToListProps = ({
  items,
  range,
  total,
}: Lauréat.GarantiesFinancières.ListerMainlevéesReadModel): ListeDemandeMainlevéeProps['list'] => {
  const mappedItems = items.map(
    ({
      appelOffre,
      demande,
      dernièreMiseÀJour,
      identifiantProjet,
      motif,
      nomProjet,
      statut,
      estPartiEnPPA,
    }) => ({
      identifiantProjet: identifiantProjet.formatter(),
      motif: motif.motif,
      statut: statut.statut,
      estPartiEnPPA,
      demandéLe: demande?.demandéeLe.formatter(),
      nomProjet,
      misÀJourLe: dernièreMiseÀJour.date.formatter(),
      appelOffre,
    }),
  );

  return {
    items: mappedItems,
    totalItems: total,
    ...mapToPagination(range, 10),
  };
};
