import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import z from 'zod';

import { Période } from '@potentiel-domain/periode';

import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import {
  commonParamsSchema,
  getPageFilters,
  getStatutDemandeFilter,
  transformToOptionalEnumArray,
} from '../_helpers';
import { getAppelOffresIdFiltrés } from '../_helpers/getAppelOffresIdFiltrés';
import { getCandidaturesStatsForPériode } from './_helpers/getCandidaturesStatsForPériode';
import { getStatutPériodeLabel } from './_helpers/getStatutPériodeLabel';
import { PériodeListPage } from './PériodeList.page';
import type { PériodeListItemProps } from './PériodeListItem';

const paramsSchema = commonParamsSchema.pick({ page: true, appelOffre: true }).extend({
  statut: transformToOptionalEnumArray(z.enum(Période.StatutPériode.statuts)),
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

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const périodes = await mediator.send<Période.ListerPériodesQuery>({
        type: 'Période.Query.ListerPériodes',
        data: {
          appelOffre: appelOffresFiltrés,
          statut,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
        },
      });

      const standardFilters = await getPageFilters({ appelOffre }, ['appelOffre']);
      const statutFilter = getStatutDemandeFilter(
        Période.StatutPériode.statuts,
        getStatutPériodeLabel,
      );

      const filters: ListFilterItem<SearchParams>[] = [statutFilter, ...standardFilters];

      const props = await mapToProps({
        périodes: [...périodes.items],
      });

      return (
        <PériodeListPage
          filters={filters}
          périodes={props}
          range={périodes.range}
          total={périodes.total}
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
