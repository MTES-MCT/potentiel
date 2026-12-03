import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { RedirectType, redirect } from 'next/navigation';
import { z } from 'zod';

import { Routes } from '@potentiel-applications/routes';
import { AppelOffre } from '@potentiel-domain/appel-offre';
import { mapToPlainObject } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import type { IdentifiantParameter } from '@/utils/identifiantParameter';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getAppelOffresParCycle } from '../_helpers/getAppelOffresParCycle';
import { optionalStringArray } from '../_helpers/optionalStringArray';
import { NotificationsListPage } from './NotificationsList.page';

const searchParamsSchema = z.object({
  page: z.coerce.number().default(1),
  appelOffre: optionalStringArray,
  cycle: z.enum(AppelOffre.cycles).optional(),
  // array string
  // ajouter domaines
});

type SearchParams = keyof z.infer<typeof searchParamsSchema>;

type PageProps = {
  searchParams?: Promise<Partial<Record<SearchParams, string>>>;
};

export const metadata: Metadata = {
  title: 'Liste des notifications',
};

export default async function Page(props: IdentifiantParameter & PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, cycle } = searchParamsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();
      const appelOffresFiltrésParCycle = cycle
        ? appelOffresRegroupés[cycle]
        : appelOffresRegroupés.total;

      const notifications = await mediator.send<Notification.ListerNotificationsQuery>({
        type: 'Notification.Query.ListerNotifications',
        data: { identifiantUtilisateur: utilisateur.identifiantUtilisateur.email },
      });

      // filtres par domaine, cycle et AO
      const filters: ListFilterItem<SearchParams>[] = [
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
          multiple: true,
        },
      ];

      // on va en profiter pour faire une refacto de ça
      // on retire le searchParam "appelOffre" si l'AO ne fait pas partie du cycle passé en searchParam
      if (
        appelOffre?.length &&
        cycle &&
        !appelOffresFiltrésParCycle.find((ao) => appelOffre.includes(ao))
      ) {
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.delete('appelOffre');
        redirect(`${Routes.Tache.lister}?${newSearchParams}`, RedirectType.replace);
      }

      return (
        <NotificationsListPage
          list={mapToPlainObject(notifications)}
          filters={filters}
          search={{ label: 'Rechercher par nom de projet', params: 'nomProjet' }}
        />
      );
    }),
  );
}
