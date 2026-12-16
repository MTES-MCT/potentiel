import type { AppelOffre } from "@potentiel-domain/appel-offre";
import type { Lauréat } from "@potentiel-domain/projet";

import { withFilters } from "../_helpers/withFilters.js";
import { encodeParameter } from "../encodeParameter.js";

type ListerMainlevéesFilters = {
  statut?: Lauréat.GarantiesFinancières.StatutMainlevéeGarantiesFinancières.RawType[];
  appelOffre?: Array<string>;
  technologie?: Array<AppelOffre.Technologie>;
};

type ListerDépôtsFilters = {
  appelOffre?: Array<string>;
  technologie?: Array<AppelOffre.Technologie>;
};

type ListerEnAttenteFilters = {
  statutProjet?: Lauréat.StatutLauréat.RawType;
  appelOffre?: Array<string>;
  technologie?: Array<AppelOffre.Technologie>;
};

export const dépôt = {
  détails: (identifiantProjet: string) =>
    `/laureats/${encodeParameter(identifiantProjet)}/garanties-financieres/depot`,
  soumettre: (identifiantProjet: string) =>
    `/laureats/${encodeParameter(identifiantProjet)}/garanties-financieres/depot/soumettre`,
  modifier: (identifiantProjet: string) =>
    `/laureats/${encodeParameter(identifiantProjet)}/garanties-financieres/depot/modifier`,
  lister: withFilters<ListerDépôtsFilters>(
    `/garanties-financieres/depots-en-cours`,
  ),
};

export const actuelles = {
  modifier: (identifiantProjet: string) =>
    `/laureats/${encodeParameter(identifiantProjet)}/garanties-financieres/actuelles/modifier`,
  enregistrer: (identifiantProjet: string) =>
    `/laureats/${encodeParameter(identifiantProjet)}/garanties-financieres/actuelles/enregistrer`,
  enregistrerAttestation: (identifiantProjet: string) =>
    `/laureats/${encodeParameter(
      identifiantProjet,
    )}/garanties-financieres/actuelles/enregistrer-attestation`,
};

export const demandeMainlevée = {
  demander: (identifiantProjet: string) =>
    `/laureats/${encodeParameter(identifiantProjet)}/garanties-financieres/mainlevee/demander`,
  détails: (identifiantProjet: string) =>
    `/laureats/${encodeParameter(identifiantProjet)}/garanties-financieres/mainlevee`,
  lister: withFilters<ListerMainlevéesFilters>(
    `/garanties-financieres/demandes-mainlevee-en-cours`,
  ),
  téléchargerModèleRéponseAccordé: (identitifiantProjet: string) =>
    `/laureats/${encodeParameter(identitifiantProjet)}/garanties-financieres/mainlevee/modele-reponse-mainlevee?estAccordée=true`,
  téléchargerModèleRéponseRejeté: (identitifiantProjet: string) =>
    `/laureats/${encodeParameter(identitifiantProjet)}/garanties-financieres/mainlevee/modele-reponse-mainlevee?estAccordée=false`,
};

export const détail = (identifiantProjet: string) =>
  `/laureats/${encodeParameter(identifiantProjet)}/garanties-financieres`;

export const téléchargerModèleMiseEnDemeure = (identitifiantProjet: string) =>
  `/laureats/${encodeParameter(identitifiantProjet)}/garanties-financieres/mainlevee/modele-mise-en-demeure`;

export const enAttente = {
  lister: withFilters<ListerEnAttenteFilters>(
    `/garanties-financieres/projets-en-attente`,
  ),
};
