import { mediator } from "mediateur";
import type { Metadata } from "next";
import { z } from "zod";

import { DateTime } from "@potentiel-domain/common";
import { mapToPlainObject } from "@potentiel-domain/core";
import { Lauréat } from "@potentiel-domain/projet";
import type { Role } from "@potentiel-domain/utilisateur";

import { getAppelOffresFiltrés } from "@/app/_helpers/getAppelOffresFiltrés";
import {
  commonParamsSchema,
  getMotifDemandeFilter,
  getPageFilters,
} from "@/app/_helpers/getPageFilters";
import { getGarantiesFinancièresMotifLabel } from "@/app/laureats/[identifiant]/(details)/garanties-financieres/_helpers/getGarantiesFinancièresMotifLabel";
import type { ListFilterItem } from "@/components/molecules/ListFilters";
import { PageWithErrorHandling } from "@/utils/PageWithErrorHandling";
import {
  mapToPagination,
  mapToRangeOptions,
  paginationSchema,
} from "@/utils/pagination";
import { withUtilisateur } from "@/utils/withUtilisateur";
import {
  ListerProjetsAvecGarantiesFinancièresEnAttentePage,
  type ListerProjetsAvecGarantiesFinancièresEnAttenteProps,
} from "./ListerProjetsAvecGarantiesFinancièresEnAttente.page";
import type { ListItemProjetAvecGarantiesFinancièresEnAttenteActions } from "./ListItemProjetAvecGarantiesFinancièresEnAttente";

const motifEnum =
  Lauréat.GarantiesFinancières.MotifDemandeGarantiesFinancières.motifs;

const searchParamsSchema = commonParamsSchema
  .pick({ appelOffre: true, technologie: true, statutProjet: true })
  .extend({
    page: paginationSchema,
    motif: z.enum(motifEnum).optional(),
  });

type SearchParams = keyof z.infer<typeof searchParamsSchema>;

type PageProps = {
  searchParams?: Promise<Record<SearchParams, string>>;
};

export const metadata: Metadata = {
  title: "Projets sans garanties financières",
};

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;
  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const { page, appelOffre, motif, statutProjet, technologie } =
        searchParamsSchema.parse(searchParams);
      const appelOffresFiltrés = await getAppelOffresFiltrés(appelOffre);

      const projetsAvecGarantiesFinancièresEnAttente =
        await mediator.send<Lauréat.GarantiesFinancières.ListerGarantiesFinancièresEnAttenteQuery>(
          {
            type: "Lauréat.GarantiesFinancières.Query.ListerGarantiesFinancièresEnAttente",
            data: {
              identifiantUtilisateur: utilisateur.identifiantUtilisateur.email,
              appelOffre: appelOffresFiltrés,
              motif,
              statut: statutProjet,
              technologie,
              range: mapToRangeOptions({ currentPage: page, itemsPerPage: 10 }),
            },
          },
        );

      const {
        statutProjet: statutProjetFilter,
        technologie: technologieFilter,
        appelOffre: appelOffreFilter,
      } = await getPageFilters({
        appelOffre,
      });

      const motifFilter = getMotifDemandeFilter(
        motifEnum,
        getGarantiesFinancièresMotifLabel,
      );

      const filters: ListFilterItem<SearchParams>[] = [
        statutProjetFilter,
        appelOffreFilter,
        motifFilter,
        technologieFilter,
      ];

      return (
        <ListerProjetsAvecGarantiesFinancièresEnAttentePage
          list={mapToListProps({
            list: projetsAvecGarantiesFinancièresEnAttente,
            role: utilisateur.rôle,
          })}
          filters={filters}
        />
      );
    }),
  );
}

type MapToListProps = {
  list: Lauréat.GarantiesFinancières.ListerGarantiesFinancièresEnAttenteReadModel;
  role: Role.ValueType;
};

const mapToListProps = ({
  list: { items, total, range },
  role,
}: MapToListProps): ListerProjetsAvecGarantiesFinancièresEnAttenteProps["list"] => {
  return {
    items: items.map((item) =>
      mapToPlainObject({
        ...item,
        actions: mapToActions({ item, role }),
      }),
    ),
    totalItems: total,
    ...mapToPagination(range, 10),
  };
};

type MapToActions = (props: {
  item: Lauréat.GarantiesFinancières.GarantiesFinancièresEnAttenteListItemReadModel;
  role: Role.ValueType;
}) => ListItemProjetAvecGarantiesFinancièresEnAttenteActions;

const mapToActions: MapToActions = ({ item, role }) =>
  item.dateLimiteSoumission.estAntérieurÀ(DateTime.now()) &&
  role.aLaPermission(
    "garantiesFinancières.mainlevée.générerModèleMiseEnDemeure",
  )
    ? ["mise-en-demeure"]
    : [];
