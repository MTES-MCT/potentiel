import type { Metadata } from 'next';
import type * as z from 'zod';

import { Routes } from '@potentiel-applications/routes';

import { getAppelOffresIdFiltrés } from '@/app/_helpers/getAppelOffresIdFiltrés';
import { commonParamsSchema, getPageFilters } from '@/app/_helpers/getPageFilters';
import type { PotentielUtilisateur } from '@/auth/utilisateur';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { ExportPage, type ExportPageProps } from './export.page';

export const metadata: Metadata = { title: 'Export de données' };

const paramsSchema = commonParamsSchema.pick({
  appelOffre: true,
  statutProjet: true,
  PPA: true,
  typeActionnariat: true,
  periode: true,
  famille: true,
});

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

type SearchParams = keyof z.infer<typeof paramsSchema>;

type ParamsType = z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { appelOffre, periode, famille, statutProjet, typeActionnariat, PPA } =
        paramsSchema.parse(searchParams);

      const appelOffresFiltrés = await getAppelOffresIdFiltrés(appelOffre);

      const {
        statutProjet: statutProjetFilter,
        PPA: PPAFilter,
        typeActionnariat: typeActionnariatFilter,
        appelOffre: appelOffreFilter,
        periode: périodeFilter,
        famille: familleFilter,
      } = await getPageFilters({ appelOffre, periode });

      const filters: ListFilterItem<SearchParams>[] = [
        statutProjetFilter,
        appelOffreFilter,
        périodeFilter,
        familleFilter,
        typeActionnariatFilter,
        PPAFilter,
      ];

      return (
        <ExportPage
          actions={mapToAction(utilisateur, {
            appelOffre: appelOffresFiltrés.length ? appelOffresFiltrés : undefined,
            periode,
            famille,
            statutProjet,
            typeActionnariat,
            PPA,
          })}
          filters={filters}
        />
      );
    }),
  );
}

type MapToAction = (
  utilisateur: PotentielUtilisateur,
  { appelOffre, famille, periode, statutProjet, typeActionnariat }: ParamsType,
) => ExportPageProps['actions'];

const mapToAction: MapToAction = (
  utilisateur,
  { appelOffre, famille, periode, statutProjet, typeActionnariat, PPA },
) => {
  const actions: ExportPageProps['actions'] = [];

  if (utilisateur.rôle.aLaPermission('raccordement.exporterDossierRaccordement')) {
    actions.push({
      type: 'exporter-raccordement',
      label: 'Dossiers de raccordement',
      url: Routes.Raccordement.exporter({
        appelOffre,
        periode,
        famille,
        statutProjet,
        typeActionnariat,
        PPA,
      }),
      availableFilters: [
        'appelOffre',
        'periode',
        'famille',
        'statutProjet',
        'typeActionnariat',
        'PPA',
      ],
      description:
        'Exporter la liste des dossiers de raccordement. Un même projet peut avoir plusieurs dossiers de raccordement.',
    });
  }

  if (utilisateur.rôle.aLaPermission('lauréat.exporterListe')) {
    actions.push({
      type: 'lister-lauréat-enrichi',
      label: 'Projets lauréats',
      url: Routes.Lauréat.exporter({
        appelOffre,
        periode,
        famille,
        statutProjet,
        typeActionnariat,
        PPA,
      }),
      availableFilters: [
        'appelOffre',
        'periode',
        'famille',
        'statutProjet',
        'typeActionnariat',
        'PPA',
      ],
      description: 'Exporter la liste des projets lauréats',
    });
  }

  if (utilisateur.rôle.aLaPermission('éliminé.exporterListe')) {
    actions.push({
      type: 'lister-éliminé-enrichi',
      label: 'Projets éliminés',
      url: Routes.Éliminé.exporter({
        appelOffre,
        periode,
        famille,
        typeActionnariat,
      }),
      availableFilters: ['appelOffre', 'periode', 'famille', 'typeActionnariat'],

      description: 'Exporter la liste des projets éliminés',
    });
  }

  if (utilisateur.rôle.aLaPermission('candidature.exporterDétailsFournisseur')) {
    actions.push({
      type: 'exporter-fournisseur',
      label: 'Données fournisseur à la candidature',
      url: Routes.Candidature.exporterFournisseur({
        appelOffre,
        periode,
        famille,
        typeActionnariat,
      }),
      availableFilters: ['appelOffre', 'periode', 'famille', 'typeActionnariat'],
      description:
        "Exporter l'intégralité des données fournisseurs telles qu'importées à la candidature du projet, sans tenir compte des éventuelles modifications apportées au cours de la vie du projet",
    });
  }

  if (utilisateur.rôle.aLaPermission('candidature.lister')) {
    actions.push({
      type: 'exporter-candidatures-non-notifiées',
      label: 'Candidatures non notifiées',
      url: Routes.Candidature.exporterCandidaturesNonNotifiées({
        appelOffre,
        periode,
        famille,
      }),
      availableFilters: ['appelOffre', 'periode', 'famille'],
      description: 'Exporter les données de candidatures non notifiées',
    });
  }

  return actions;
};
