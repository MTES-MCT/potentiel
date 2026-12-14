import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Notification } from '@potentiel-domain/notifications';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import type { IdentifiantParameter } from '@/utils/identifiantParameter';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { transformToOptionalEnumArray } from '../_helpers';
import { getAppelOffresParCycle } from '../_helpers/getAppelOffresParCycle';
import {
  domainesAvecInformationEnregistrée,
  getDomaineAvecInformationEnregistréeLabel,
} from '../_helpers/getDomaineAvecInformationEnregistréeLabel';
import { optionalStringArray } from '../_helpers/optionalStringArray';
import { NotificationsListPage } from './NotificationsList.page';

const searchParamsSchema = z.object({
  page: z.coerce.number().default(1),
  appelOffre: optionalStringArray,
  domaine: transformToOptionalEnumArray(z.enum(domainesAvecInformationEnregistrée)),
  nomProjet: z.string().optional(),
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
      const { page, appelOffre, domaine, nomProjet } = searchParamsSchema.parse(searchParams);

      // à changer rebase
      const appelOffresRegroupés = await getAppelOffresParCycle();
      const appelOffresFiltrésParCycle = appelOffresRegroupés.total;

      const notifications = await mediator.send<Notification.ListerNotificationsQuery>({
        type: 'Notification.Query.ListerNotifications',
        data: {
          identifiantUtilisateur: utilisateur.identifiantUtilisateur.email,
          appelOffre: appelOffresFiltrésParCycle,
          nomProjet,
          domaine,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
        },
      });

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: `Appel d'offres`,
          searchParamKey: 'appelOffre',
          options: appelOffresFiltrésParCycle.map((appelOffre) => ({
            label: appelOffre,
            value: appelOffre,
          })),
          multiple: true,
        },
        {
          label: 'Type de modification',
          searchParamKey: 'domaine',
          options: domainesAvecInformationEnregistrée.map((domaine) => ({
            label: getDomaineAvecInformationEnregistréeLabel(domaine),
            value: domaine,
          })),
          multiple: true,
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
