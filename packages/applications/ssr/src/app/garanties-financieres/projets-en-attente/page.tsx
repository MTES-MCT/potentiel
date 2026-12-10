import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { RedirectType, redirect } from 'next/navigation';
import { z } from 'zod';

import { Routes } from '@potentiel-applications/routes';
import { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime } from '@potentiel-domain/common';
import { mapToPlainObject } from '@potentiel-domain/core';
import { Lauréat } from '@potentiel-domain/projet';
import type { Role } from '@potentiel-domain/utilisateur';

import { getTechnologieTypeLabel, transformToOptionalEnumArray } from '@/app/_helpers';
import { getAppelOffresParCycle } from '@/app/_helpers/getAppelOffresParCycle';
import { getStatutLauréatLabel } from '@/app/_helpers/getStatutLauréatLabel';
import { optionalStringArray } from '@/app/_helpers/optionalStringArray';
import { getGarantiesFinancièresMotifLabel } from '@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getGarantiesFinancièresMotifLabel';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToPagination, mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  ListerProjetsAvecGarantiesFinancièresEnAttentePage,
  type ListerProjetsAvecGarantiesFinancièresEnAttenteProps,
} from './ListerProjetsAvecGarantiesFinancièresEnAttente.page';
import type { ListItemProjetAvecGarantiesFinancièresEnAttenteActions } from './ListItemProjetAvecGarantiesFinancièresEnAttente';

const searchParamsSchema = z.object({
  page: z.coerce.number().default(1),
  appelOffre: optionalStringArray,
  motif: z.enum(Lauréat.GarantiesFinancières.MotifDemandeGarantiesFinancières.motifs).optional(),
  statut: z.enum(Lauréat.StatutLauréat.statuts).optional(),
  cycle: transformToOptionalEnumArray(z.enum(AppelOffre.cycles)),
  technologie: transformToOptionalEnumArray(z.enum(AppelOffre.technologies)),
});

type SearchParams = keyof z.infer<typeof searchParamsSchema>;

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = {
  title: 'Projets sans garanties financières',
};

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, cycle, motif, statut, technologie } =
        searchParamsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();
      const appelOffresFiltrésParCycle = cycle
        ? cycle.flatMap((c) => appelOffresRegroupés[c])
        : appelOffresRegroupés.total;

      const projetsAvecGarantiesFinancièresEnAttente =
        await mediator.send<Lauréat.GarantiesFinancières.ListerGarantiesFinancièresEnAttenteQuery>({
          type: 'Lauréat.GarantiesFinancières.Query.ListerGarantiesFinancièresEnAttente',
          data: {
            identifiantUtilisateur: utilisateur.identifiantUtilisateur.email,
            appelOffre: appelOffre ? appelOffre : appelOffresFiltrésParCycle,
            motif,
            statut,
            technologie,
            range: mapToRangeOptions({ currentPage: page, itemsPerPage: 10 }),
          },
        });

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: 'Statut du projet',
          searchParamKey: 'statut',
          options: Lauréat.StatutLauréat.statuts.map((value) => ({
            label: getStatutLauréatLabel(value),
            value,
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
          label: 'Motif',
          searchParamKey: 'motif',
          options: Lauréat.GarantiesFinancières.MotifDemandeGarantiesFinancières.motifs.map(
            (motif) => ({
              label: getGarantiesFinancièresMotifLabel(motif),
              value: motif,
            }),
          ),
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
          `${Routes.GarantiesFinancières.enAttente.lister()}?${newSearchParams}`,
          RedirectType.replace,
        );
      }

      return (
        <ListerProjetsAvecGarantiesFinancièresEnAttentePage
          list={mapToListProps({
            list: projetsAvecGarantiesFinancièresEnAttente,
            role: utilisateur.rôle,
          })}
          filters={filters}
        />
      );
    }),
  );
}

type MapToListProps = {
  list: Lauréat.GarantiesFinancières.ListerGarantiesFinancièresEnAttenteReadModel;
  role: Role.ValueType;
};

const mapToListProps = ({
  list: { items, total, range },
  role,
}: MapToListProps): ListerProjetsAvecGarantiesFinancièresEnAttenteProps['list'] => {
  return {
    items: items.map((item) =>
      mapToPlainObject({
        ...item,
        actions: mapToActions({ item, role }),
      }),
    ),
    totalItems: total,
    ...mapToPagination(range, 10),
  };
};

type MapToActions = (props: {
  item: Lauréat.GarantiesFinancières.GarantiesFinancièresEnAttenteListItemReadModel;
  role: Role.ValueType;
}) => ListItemProjetAvecGarantiesFinancièresEnAttenteActions;

const mapToActions: MapToActions = ({ item, role }) =>
  item.dateLimiteSoumission.estAntérieurÀ(DateTime.now()) &&
  role.aLaPermission('garantiesFinancières.mainlevée.générerModèleMiseEnDemeure')
    ? ['mise-en-demeure']
    : [];
