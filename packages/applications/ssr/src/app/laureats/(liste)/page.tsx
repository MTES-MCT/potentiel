import { mediator } from "mediateur";
import type { Metadata } from "next";
import { z } from "zod";

import { Routes } from "@potentiel-applications/routes";
import type { AppelOffre } from "@potentiel-domain/appel-offre";
import { mapToPlainObject } from "@potentiel-domain/core";
import type { Lauréat } from "@potentiel-domain/projet";

import {
  commonParamsSchema,
  getPageFilters,
} from "@/app/_helpers/getPageFilters";
import type { ListFilterItem } from "@/components/molecules/ListFilters";
import { projectListLegendSymbols } from "@/components/molecules/projet/liste/ProjectListLegendAndSymbols";
import { PageWithErrorHandling } from "@/utils/PageWithErrorHandling";
import {
  mapToPagination,
  mapToRangeOptions,
  paginationSchema,
} from "@/utils/pagination";
import { withUtilisateur } from "@/utils/withUtilisateur";
import { LauréatListPage, type LauréatListPageProps } from "./LauréatList.page";

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = { title: "Projets lauréats" };

const paramsSchema = commonParamsSchema
  .pick({
    appelOffre: true,
    statutProjet: true,
    PPA: true,
    typeActionnariat: true,
  })
  .extend({
    page: paginationSchema,
    search: z.string().optional(),
    periode: z.string().optional(),
    famille: z.string().optional(),
  });

type SearchParams = keyof z.infer<typeof paramsSchema>;

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const {
        page,
        search,
        appelOffre,
        periode,
        famille,
        statutProjet,
        typeActionnariat,
        PPA,
      } = paramsSchema.parse(searchParams);

      const lauréats = await mediator.send<Lauréat.ListerLauréatQuery>({
        type: "Lauréat.Query.ListerLauréat",
        data: {
          utilisateur: utilisateur.identifiantUtilisateur.email,
          search,
          appelOffre,
          periode,
          famille,
          statut: statutProjet,
          typeActionnariat,
          estPartiEnPPA: PPA,
          range: mapToRangeOptions({
            currentPage: page,
            itemsPerPage: 10,
          }),
        },
      });

      const appelOffres = await mediator.send<AppelOffre.ListerAppelOffreQuery>(
        {
          type: "AppelOffre.Query.ListerAppelOffre",
          data: {},
        },
      );

      const appelOffresFiltré = appelOffres.items.find((a) =>
        appelOffre?.includes(a.id),
      );

      const périodeFiltrée = appelOffresFiltré?.periodes.find(
        (p) => p.id === periode,
      );

      const périodeOptions =
        appelOffresFiltré?.periodes.map(({ title, id }) => ({
          label: title,
          value: id,
        })) ?? [];

      const familleOptions =
        périodeFiltrée?.familles.map(({ title, id }) => ({
          label: title,
          value: id,
        })) ?? [];

      const {
        statutProjet: statutProjetFilter,
        PPA: PPAFilter,
        typeActionnariat: typeActionnariatFilter,
      } = await getPageFilters({ appelOffre });

      const filters: ListFilterItem<SearchParams>[] = [
        statutProjetFilter,
        {
          label: `Appel d'offres`,
          searchParamKey: "appelOffre",
          options: appelOffres.items.map((appelOffre) => ({
            label: appelOffre.id,
            value: appelOffre.id,
          })),
          multiple: true,
          affects: ["periode", "famille"],
        },
        {
          label: "Période",
          searchParamKey: "periode",
          options: périodeOptions,
          affects: ["famille"],
        },
        {
          label: "Famille",
          searchParamKey: "famille",
          options: familleOptions,
        },
        typeActionnariatFilter,
        PPAFilter,
      ];

      const actions: LauréatListPageProps["actions"] =
        utilisateur.rôle.aLaPermission("période.consulterSynthèse") &&
        appelOffre?.length === 1 &&
        periode &&
        lauréats.total > 0
          ? [
              {
                label: `Télécharger la synthèse des lauréats de la période`,
                href: Routes.Période.exporterSynthèsePériode({
                  appelOffre: appelOffre[0],
                  periode,
                  type: "laureat",
                }),
                type: "download-document",
              },
            ]
          : [];

      return (
        <LauréatListPage
          list={{
            items: lauréats.items.map(mapToPlainObject),
            ...mapToPagination(lauréats.range),
            totalItems: lauréats.total,
          }}
          filters={filters}
          legend={{
            symbols: projectListLegendSymbols,
          }}
          actions={actions}
        />
      );
    }),
  );
}
