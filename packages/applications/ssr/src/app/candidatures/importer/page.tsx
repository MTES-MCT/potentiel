import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Période } from '@potentiel-domain/periode';
import type { Candidature } from '@potentiel-domain/projet';

import { getCandidaturesStatsForPériode } from '@/app/periodes/_helpers/getCandidaturesStatsForPériode';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { withUtilisateur } from '@/utils/withUtilisateur';
import type { ImporterCandidaturesFormProps } from './ImporterCandidatures.form';
import { ImporterCandidaturesPage } from './ImporterCandidatures.page';

const paramsSchema = z.object({
  estUnReimport: z.stringbool().optional(),
});

type PageProps = {
  searchParams?: Promise<Record<string, string>>;
};

export const metadata: Metadata = { title: 'Importer des candidats' };

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      utilisateur.rôle.peutExécuterMessage<Candidature.ImporterCandidatureUseCase>(
        'Candidature.UseCase.ImporterCandidature',
      );

      const { estUnReimport } = paramsSchema.parse(searchParams);

      const périodes = await mediator.send<Période.ListerPériodesQuery>({
        type: 'Période.Query.ListerPériodes',
        data: {
          ...(!estUnReimport && { statut: ['en-attente-d-import', 'import-initié', 'importée'] }),
        },
      });

      const périodesProps = await mapToPériodesProps({ périodes: périodes.items });

      return PageWithErrorHandling(async () => (
        <ImporterCandidaturesPage
          périodes={périodesProps}
          importMultipleAOEtPeriodesPossible={process.env.APPLICATION_STAGE !== 'production'}
          estUnReimport={!!estUnReimport}
        />
      ));
    }),
  );
}

type MapToPériodesProps = (args: {
  périodes: Readonly<Période.ListerPériodeItemReadModel[]>;
}) => Promise<ImporterCandidaturesFormProps['périodes']>;

const mapToPériodesProps: MapToPériodesProps = async ({ périodes }) => {
  const résultats = await Promise.all(
    périodes.map(async ({ identifiantPériode, statutPériode, typeImport }) => {
      const { appelOffre, période } = identifiantPériode;

      const stats = await getCandidaturesStatsForPériode(
        appelOffre,
        période,
        statutPériode.estNotifiée(),
      );

      return {
        identifiantPériode,
        nombreDeCandidatsDéjàImportés: stats.tous.total,
        typeImport,
      };
    }),
  );

  return résultats
    .sort((a, b) =>
      getPériodeLabelForSorting(a.identifiantPériode).localeCompare(
        getPériodeLabelForSorting(b.identifiantPériode),
      ),
    )
    .map(({ identifiantPériode, nombreDeCandidatsDéjàImportés, typeImport }) => ({
      identifiantPériode: mapToPlainObject(identifiantPériode),
      nombreDeCandidatsDéjàImportés,
      typeImport,
    }));
};

const getPériodeLabelForSorting = (identifiantPériode: Période.IdentifiantPériode.ValueType) =>
  `${identifiantPériode.appelOffre}#${identifiantPériode.période.padStart(2)}`;
