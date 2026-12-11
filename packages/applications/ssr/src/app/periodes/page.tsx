import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import z from 'zod';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import type { Période } from '@potentiel-domain/periode';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { getCandidaturesStatsForPériode } from './_helpers/getCandidaturesStatsForPériode';
import { getPériodesPartiellementNotifiées } from './_helpers/getPériodesPartiellementNotifiées';
import { PériodeListPage } from './PériodeList.page';
import type { PériodeListItemProps } from './PériodeListItem';

const paramsSchema = z.object({
  page: z.coerce.number().int().optional().default(1),
  appelOffre: z.string().optional(),
  statut: z.enum(['notifiee', 'a-notifier']).optional(),
});

type SearchParams = keyof z.infer<typeof paramsSchema>;

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Périodes à notifier' };

export default async function Page(props0: PageProps) {
  const searchParams = await props0.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      utilisateur.rôle.peutExécuterMessage<Période.ListerPériodesQuery>(
        'Période.Query.ListerPériodes',
      );

      const { page, appelOffre, statut } = paramsSchema.parse(searchParams);

      const estNotifiée = statut === undefined ? undefined : statut === 'notifiee';

      const périodes = await mediator.send<Période.ListerPériodesQuery>({
        type: 'Période.Query.ListerPériodes',
        data: {
          appelOffre,
          estNotifiée,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
        },
      });

      const appelOffres = await mediator.send<AppelOffre.ListerAppelOffreQuery>({
        type: 'AppelOffre.Query.ListerAppelOffre',
        data: {},
      });

      const filters: ListFilterItem<SearchParams>[] = [
        {
          label: `Appel d'offres`,
          searchParamKey: 'appelOffre',
          options: appelOffres.items.map((item) => ({
            label: item.id,
            value: item.id,
          })),
        },
        {
          label: `Statut`,
          searchParamKey: 'statut',
          options: [
            {
              label: 'Notifiée',
              value: 'notifiee',
            },
            {
              label: 'À notifier',
              value: 'a-notifier',
            },
          ],
        },
      ];

      const périodesPartiellementNotifiées =
        estNotifiée === false ? await getPériodesPartiellementNotifiées(appelOffre) : [];

      const props = await mapToProps({
        périodes: périodesPartiellementNotifiées
          .concat(périodes.items)
          .filter(
            (val, i, self) =>
              self.findIndex((x) => x.identifiantPériode.estÉgaleÀ(val.identifiantPériode)) === i,
          ),
      });

      return (
        <PériodeListPage
          filters={filters}
          périodes={props}
          range={périodes.range}
          total={périodes.total + périodesPartiellementNotifiées.length}
        />
      );
    }),
  );
}

type MapToProps = (args: {
  périodes: Période.ListerPériodeItemReadModel[];
}) => Promise<ReadonlyArray<PériodeListItemProps>>;

const mapToProps: MapToProps = async ({ périodes }) =>
  Promise.all(
    périodes.map(async (période) => {
      const { appelOffre, période: périodeId } = période.identifiantPériode;
      const stats = await getCandidaturesStatsForPériode(
        appelOffre,
        périodeId,
        période.statutPériode.estNotifiée(),
      );
      return {
        identifiantPériode: période.identifiantPériode.formatter(),
        statut: période.statutPériode.formatter(),
        estPartiellementNotifiée: !!stats.restantsÀNotifierAprèsNotification,
      };
    }),
  );
