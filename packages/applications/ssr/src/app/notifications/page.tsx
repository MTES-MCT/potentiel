import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import { Notification } from '@potentiel-domain/notifications';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import type { IdentifiantParameter } from '@/utils/identifiantParameter';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { commonParamsSchema, getPageFilters, transformToOptionalEnumArray } from '../_helpers';
import { getAppelOffresIdFiltrés } from '../_helpers/getAppelOffresIdFiltrés';
import { getLabelFromNotificationEventType } from '../_helpers/getListItemDataFromNotificationEventType';
import { NotificationsListPage } from './NotificationsList.page';

const paramsSchema = commonParamsSchema.pick({ page: true, appelOffre: true }).extend({
  eventType: transformToOptionalEnumArray(z.enum(Notification.Saga.subscriptionEventTypes)),
  nomProjet: z.string().optional(),
  estLue: z.stringbool().optional(),
});

type SearchParams = keyof z.infer<typeof paramsSchema>;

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
      const { page, appelOffre, eventType, nomProjet, estLue } = paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const standardFilters = await getPageFilters({ appelOffre }, ['appelOffre']);

      const notifications = await mediator.send<Notification.ListerNotificationsQuery>({
        type: 'Notification.Query.ListerNotifications',
        data: {
          identifiantUtilisateur: utilisateur.identifiantUtilisateur.email,
          appelOffre: appelOffresFiltrés,
          nomProjet,
          eventType,
          estLue,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
        },
      });

      const filters: ListFilterItem<SearchParams>[] = [
        ...standardFilters,
        {
          label: 'Type de modification',
          searchParamKey: 'eventType',
          options: Notification.Saga.subscriptionEventTypes.map((type) => ({
            label: getLabelFromNotificationEventType(type),
            value: type,
          })),
          multiple: true,
        },
        {
          label: 'Statut',
          searchParamKey: 'estLue',
          options: [
            { label: 'Lues', value: 'true' },
            { label: 'Non lues', value: 'false' },
          ],
        },
      ];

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
