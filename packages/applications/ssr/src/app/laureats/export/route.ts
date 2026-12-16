import { mediator } from "mediateur";

import { formatDateForDocument } from "@potentiel-applications/document-builder";
import {
  Candidature,
  IdentifiantProjet,
  Lauréat,
} from "@potentiel-domain/projet";
import type { AjouterStatistiqueUtilisationCommand } from "@potentiel-domain/statistiques-utilisation";
import { AccèsFonctionnalitéRefuséError } from "@potentiel-domain/utilisateur";
import { ExportCSV } from "@potentiel-libraries/csv";

import {
  afficherBooleanValue,
  getNatureDeLExploitationTypeLabel,
  getTypologieInstallationLabel,
} from "@/app/_helpers";
import { getFiltresActifs } from "@/app/_helpers/getFiltresActifs";
import { getSearchParamsValues } from "@/app/_helpers/searchParams";
import { apiAction } from "@/utils/apiAction";
import { withUtilisateur } from "@/utils/withUtilisateur";

export const GET = async (request: Request) =>
  apiAction(async () =>
    withUtilisateur(async (utilisateur) => {
      if (!utilisateur.rôle.aLaPermission("lauréat.exporterListe")) {
        throw new AccèsFonctionnalitéRefuséError(
          "lauréat.exporterListe",
          utilisateur.rôle.nom,
        );
      }

      const {
        appelOffre,
        periode,
        famille,
        typeActionnariat,
        identifiantProjet,
        statutProjet,
        estPartiEnPPA,
      } = getSearchParamsValues({
        searchParams: new URL(request.url).searchParams,
        config: {
          appelOffre: "multiple",
          periode: "single",
          famille: "single",
          typeActionnariat: "multiple",
          identifiantProjet: "single",
          statutProjet: "multiple",
          estPartiEnPPA: "single",
        },
      });

      const lauréatEnrichiList =
        await mediator.send<Lauréat.ListerLauréatEnrichiQuery>({
          type: "Lauréat.Query.ListerLauréatEnrichi",
          data: {
            utilisateur: utilisateur.identifiantUtilisateur.email,
            identifiantProjet: identifiantProjet
              ? IdentifiantProjet.convertirEnValueType(
                  identifiantProjet,
                ).formatter()
              : undefined,
            appelOffre,
            famille,
            periode,
            statut: statutProjet?.length
              ? statutProjet.map((value) =>
                  Lauréat.StatutLauréat.convertirEnValueType(value).formatter(),
                )
              : undefined,
            typeActionnariat: typeActionnariat?.length
              ? typeActionnariat.map((value) =>
                  Candidature.TypeActionnariat.convertirEnValueType(
                    value,
                  ).formatter(),
                )
              : undefined,
            estPartiEnPPA:
              estPartiEnPPA === "true"
                ? true
                : estPartiEnPPA === "false"
                  ? false
                  : undefined,
          },
        });

      const csv = await ExportCSV.toCSV<
        Record<
          keyof Lauréat.LauréatEnrichiListItemReadModel,
          string | number | undefined
        >
      >({
        fields: [
          { value: "identifiantProjet", label: "Identifiant projet" },
          { value: "appelOffre", label: "Appel d'offres" },
          { value: "période", label: "Période" },
          { value: "famille", label: "Famille" },
          { value: "numéroCRE", label: "Numéro CRE" },
          { value: "nomProjet", label: "Nom du projet" },
          { value: "statut", label: "Statut du projet" },
          {
            value: "volumeRéservé",
            label: "Fait partie du volume réservé",
          },
          { value: "technologie", label: "Technologie" },
          { value: "estPartiEnPPA", label: "PPA" },
          { value: "adresse1", label: "Adresse 1" },
          { value: "adresse2", label: "Adresse 2" },
          { value: "commune", label: "Commune" },
          { value: "codePostal", label: "Code postal" },
          { value: "département", label: "Département" },
          { value: "région", label: "Région" },
          { value: "latitude", label: "Latitude" },
          { value: "longitude", label: "Longitude" },
          { value: "siren", label: "Numéro SIREN" },
          { value: "siret", label: "Numéro SIRET" },
          { value: "actionnaire", label: "Actionnaire" },
          { value: "typeActionnariat", label: "Type d'actionnariat" },
          {
            value: "raisonSocialeGestionnaireRéseau",
            label: "Gestionnaire réseau",
          },
          {
            value: "dateAchèvementPrévisionnelle",
            label: "Date d'achèvement prévisionnelle",
          },
          { value: "dateAchèvementRéelle", label: "Date d'achèvement réelle" },
          { value: "dateMiseEnService", label: "Date de mise en service" },
          {
            value: "référenceDossierRaccordement",
            label: "Référence dossier de raccordement",
          },
          { value: "prixReference", label: "Prix de référence" },
          { value: "puissance", label: "Puissance installée" },
          { value: "puissanceDeSite", label: "Puissance de site" },
          { value: "unitéPuissance", label: "Unité de puissance" },
          {
            value: "coefficientKChoisi",
            label: "Coefficient K",
          },
          {
            value: "numéroAutorisation",
            label: "Autorisation",
          },
          {
            value: "installateur",
            label: "Installateur",
          },
          {
            value: "installationAvecDispositifDeStockage",
            label: "Installation avec dispositif de stockage",
          },
          {
            value: "capacitéDuDispositifDeStockageEnKWh",
            label: "Capacité du dispositif de stockage (kWh)",
          },

          {
            value: "puissanceDuDispositifDeStockageEnKW",
            label: "Puissance du dispositif de stockage (kW)",
          },
          {
            value: "typologieInstallation",
            label: "Typologie de l'installation",
          },
          {
            value: "typeNatureDeLExploitation",
            label: "Type de nature de l'exploitation",
          },
          {
            value: "tauxPrévisionnelACI",
            label: "Taux prévisionnel ACI (%)",
          },
          {
            value: "tauxPrévisionnelACC",
            label: "Taux prévisionnel ACC (%)",
          },
          { value: "composantsRésilients", label: "Composants résilients" },
          {
            value: "typeTerrainImplantation",
            label: "Type de terrain d'implantation",
          },
          {
            value: "natureExacteDuTerrain",
            label: "Nature exacte du terrain",
          },
          {
            value: "dateObtentionCETI",
            label: "Date obtention CETI",
          },
          {
            value: "surfaceProjetéeAuSol",
            label: "Surface projetée au sol (ha)",
          },
          {
            value: "surfaceTotaleTerrainImplantation",
            label: "Surface terrain implantation (ha)",
          },
          { value: "trackers", label: "Présence de trackers" },
          {
            value: "typeDeZonePluOuPlui",
            label: "Type de zone pour les implantations sur PLU ou PLUi",
          },
          {
            value: "typeDeZonePos",
            label: "Type de zone pour les implantations sur POS",
          },
          {
            value: "typeDeZoneAutres",
            label: 'Type de zone pour les implantations "Autres"',
          },
          { value: "technologieÉolien", label: "Technologie (éolien)" },
          { value: "diamètreRotorEnMètres", label: "Diamètre rotor (m)" },
          {
            value: "hauteurBoutDePâleEnMètres",
            label: "Hauteur bout de pâle (m)",
          },
          { value: "installationRenouvelée", label: "Installation renouvelée" },
          {
            value: "puissanceDuProjetInitial",
            label: "Puissance du projet initial",
          },
          {
            value: "nombreDAérogénérateurs",
            label: "Nombre d'aérogénérateurs",
          },
          {
            value: "puissanceUnitaireDesAérogénérateurs",
            label: "Puissance unitaire des aérogénérateurs",
          },
        ],

        data: lauréatEnrichiList.items.map((item) => ({
          latitude: "",
          longitude: "",
          ...item,
          identifiantProjet: item.identifiantProjet.formatter(),
          statut: item.statut.formatter(),
          estPartiEnPPA: item.estPartiEnPPA ? "Oui" : "Non",
          unitéPuissance: item.unitéPuissance.formatter(),
          typeActionnariat: item.typeActionnariat?.formatter(),
          dateAchèvementPrévisionnelle: formatDateForDocument(
            item.dateAchèvementPrévisionnelle?.date,
          ),
          dateAchèvementRéelle: item.dateAchèvementRéelle
            ? formatDateForDocument(item.dateAchèvementRéelle.date)
            : "",
          dateMiseEnService: item.dateMiseEnService
            ? formatDateForDocument(item.dateMiseEnService.date)
            : "",
          référenceDossierRaccordement: item.référenceDossierRaccordement
            ? item.référenceDossierRaccordement.formatter()
            : "",
          coefficientKChoisi:
            item.coefficientKChoisi === undefined
              ? undefined
              : item.coefficientKChoisi
                ? "Oui"
                : "Non",
          installationAvecDispositifDeStockage:
            item.installationAvecDispositifDeStockage === undefined
              ? undefined
              : item.installationAvecDispositifDeStockage
                ? "Oui"
                : "Non",
          puissanceDuDispositifDeStockageEnKW:
            item.puissanceDuDispositifDeStockageEnKW,
          capacitéDuDispositifDeStockageEnKWh:
            item.capacitéDuDispositifDeStockageEnKWh,
          typologieInstallation: item.typologieInstallation
            ?.map(({ typologie }) => getTypologieInstallationLabel(typologie))
            .join(", "),
          typeNatureDeLExploitation: item.typeNatureDeLExploitation
            ? getNatureDeLExploitationTypeLabel(
                item.typeNatureDeLExploitation.type,
              )
            : undefined,
          volumeRéservé: afficherBooleanValue(item.volumeRéservé),
          installationRenouvelée: afficherBooleanValue(
            item.installationRenouvelée,
          ),
          trackers: afficherBooleanValue(item.trackers),
        })),
      });

      await mediator.send<AjouterStatistiqueUtilisationCommand>({
        type: "System.Statistiques.AjouterStatistiqueUtilisation",
        data: {
          type: "exportCsv",
          données: {
            typeExport: "lauréatEnrichi",
            utilisateur: {
              role: utilisateur.rôle.nom,
              email: utilisateur.identifiantUtilisateur.email,
            },
            nombreLignes: lauréatEnrichiList.items.length,
            filtres: getFiltresActifs({
              appelOffre,
              periode,
              famille,
              statutProjet,
              typeActionnariat,
              identifiantProjet,
              estPartiEnPPA,
            }),
          },
        },
      });

      const fileName = `export_laureats.csv`;

      return new Response(csv, {
        headers: {
          "content-type": "text/csv",
          "content-disposition": `attachment; filename=${fileName}`,
        },
      });
    }),
  );
