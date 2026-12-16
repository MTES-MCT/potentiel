import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { z } from 'zod';

import { mapToPlainObject } from '@potentiel-domain/core';
import type { Lauréat } from '@potentiel-domain/projet';
import type { GestionnaireRéseau } from '@potentiel-domain/reseau';

import { getAppelOffresFiltrés } from '@/app/_helpers/getAppelOffresFiltrés';
import { getAppelOffresParCycle } from '@/app/_helpers/getAppelOffresParCycle';
import { commonParamsSchema, getPageFilters } from '@/app/_helpers/getPageFilters';
import type { ListFilterItem } from '@/components/molecules/ListFilters';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { mapToRangeOptions } from '@/utils/pagination';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { DossierRaccordementListPage } from './DossierRaccordementList.page';

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: 'Dossiers de raccordement' };

const searchParamsSchema = commonParamsSchema
  .pick({ appelOffre: true, statut: true, PPA: true })
  .extend({
    page: z.coerce.number().int().optional().default(1),
    referenceDossier: z.string().optional(),
    identifiantGestionnaireReseau: z.string().optional(),
    avecDateMiseEnService: z.stringbool().optional(),
  });

type SearchParams = keyof z.infer<typeof searchParamsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const {
        identifiantGestionnaireReseau,
        appelOffre,
        avecDateMiseEnService,
        page,
        referenceDossier,
        statut,
        PPA,
      } = searchParamsSchema.parse(searchParams);

      const appelOffresRegroupés = await getAppelOffresParCycle();
      const appelOffresFiltrés = getAppelOffresFiltrés(appelOffresRegroupés, appelOffre);

      const dossiers = await mediator.send<Lauréat.Raccordement.ListerDossierRaccordementQuery>({
        type: 'Lauréat.Raccordement.Query.ListerDossierRaccordementQuery',
        data: {
          utilisateur: utilisateur.identifiantUtilisateur.email,
          identifiantGestionnaireRéseau: identifiantGestionnaireReseau,
          appelOffre: appelOffresFiltrés,
          avecDateMiseEnService,
          range: mapToRangeOptions({
            currentPage: page,
          }),
          référenceDossier: referenceDossier,
          statutProjet: statut,
          estPartiEnPPA: PPA,
        },
      });

      const listeGestionnaireRéseau = utilisateur.rôle.estGrd()
        ? []
        : (
            await mediator.send<GestionnaireRéseau.ListerGestionnaireRéseauQuery>({
              type: 'Réseau.Gestionnaire.Query.ListerGestionnaireRéseau',
              data: {},
            })
          ).items;

      const {
        statut: statutFilter,
        appelOffre: appelOffreFilter,
        PPA: PPAFilter,
      } = await getPageFilters({
        appelOffre,
      });

      const filters: ListFilterItem<SearchParams>[] = [
        statutFilter,
        appelOffreFilter,
        {
          label: 'Gestionnaires réseaux',
          searchParamKey: 'identifiantGestionnaireReseau',
          options: listeGestionnaireRéseau.map(
            ({ raisonSociale, identifiantGestionnaireRéseau }) => ({
              label: raisonSociale,
              value: identifiantGestionnaireRéseau.formatter(),
            }),
          ),
        },
        {
          label: 'Mise en service',
          searchParamKey: 'avecDateMiseEnService',
          options: [
            {
              label: 'Date transmise',
              value: 'true',
            },
            {
              label: 'Date non transmise',
              value: 'false',
            },
          ],
        },
        PPAFilter,
      ];

      const filteredFilters = filters.filter((filter) => filter.options.length);

      return (
        <DossierRaccordementListPage
          list={mapToPlainObject(mapToProps(dossiers))}
          filters={filteredFilters}
        />
      );
    }),
  );
}

const mapToProps = (dossiers: Lauréat.Raccordement.ListerDossierRaccordementReadModel) => {
  return {
    ...dossiers,
    items: dossiers.items.map((dossier) => ({
      ...dossier,
      raisonSocialeGestionnaireRéseau: dossier.raisonSocialeGestionnaireRéseau,
    })),
  };
};
