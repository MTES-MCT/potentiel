import Notice from '@codegouvfr/react-dsfr/Notice';
import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import z from 'zod';

import type { Accès } from '@potentiel-domain/projet';

import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import { commonParamsSchema, getPageFilters } from '@/app/_helpers/getPageFilters';
import { Link } from '@/components/atoms/LinkNoPrefetch';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { paginationSchema } from '@/utils/pagination';
import { PageWithErrorHandling } from '../../utils/PageWithErrorHandling';
import { mapToRangeOptions } from '../../utils/pagination';
import { withUtilisateur } from '../../utils/withUtilisateur';
import { chiffrerIdentifiantProjet, generateIV } from './_helpers/chiffrement';
import { RéclamerProjetsListPage } from './RéclamerProjetList.page';
import type { RéclamerProjetsListItemProps } from './RéclamerProjetsListItem';

const searchParamsSchema = commonParamsSchema.pick({ appelOffre: true, periode: true }).extend({
  page: paginationSchema,
  nomProjet: z.string().optional(),
});

type SearchParams = keyof z.infer<typeof searchParamsSchema>;

type PageProps = {
  searchParams?: Promise<Partial<Record<SearchParams, string>>>;
};

export const metadata: Metadata = {
  title: 'Projets à réclamer',
};

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      utilisateur.rôle.peutExécuterMessage<Accès.RéclamerAccèsProjetUseCase>(
        'Projet.Accès.UseCase.RéclamerAccèsProjet',
      );

      const {
        page,
        appelOffre,
        nomProjet,
        periode: période,
      } = searchParamsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const projetsÀRéclamer = await mediator.send<Accès.ListerProjetsÀRéclamerQuery>({
        type: 'Projet.Accès.Query.ListerProjetsÀRéclamer',
        data: {
          appelOffre: appelOffresFiltrés,
          période,
          nomProjet,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
        },
      });

      const { appelOffre: appelOffreFilter, periode: périodeFilter } = await getPageFilters({
        appelOffre,
      });

      const filters: ListFilterItem<SearchParams>[] = [appelOffreFilter, périodeFilter];

      const iv = generateIV();

      return (
        <RéclamerProjetsListPage
          filters={filters}
          projets={mapToProps(
            projetsÀRéclamer.items,
            utilisateur.identifiantUtilisateur.formatter(),
            iv,
          )}
          range={projetsÀRéclamer.range}
          total={projetsÀRéclamer.total}
          complement={
            <Notice
              title="Vous ne retrouvez pas votre projet ?"
              description={
                <Link
                  href="https://docs.potentiel.beta.gouv.fr/guide-dutilisation/pages-daide/en-tant-que-porteur-de-projet/designation-des-projets-sur-potentiel"
                  target="_blank"
                >
                  Consultez notre guide d’utilisation{' '}
                  <span className="sr-only">dans un nouvel onglet</span>
                </Link>
              }
            />
          }
        />
      );
    }),
  );
}

const mapToProps = (
  projets: Accès.ListerProjetsÀRéclamerReadModel['items'],
  emailUtilisateur: string,
  iv: string,
): Array<RéclamerProjetsListItemProps> =>
  projets.map((projet) => ({
    identifiantProjet: chiffrerIdentifiantProjet(projet.identifiantProjet.formatter(), iv),
    appelOffre: projet.identifiantProjet.appelOffre,
    période: projet.identifiantProjet.période,
    famille: projet.identifiantProjet.famille,
    nomProjet: projet.nomProjet,
    userHasSameEmail: projet.emailContact === emailUtilisateur,
    puissance: projet.puissance,
    région: projet.région,
    iv,
  }));
