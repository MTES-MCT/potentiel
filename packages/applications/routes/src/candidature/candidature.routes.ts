import { createIdentifiantRoute } from '../_helpers/createRoute.js';
import { withFilters } from '../_helpers/withFilters.js';

export const importer = withFilters<{
  estUnReimport?: boolean;
  appelOffre?: string;
  periode?: string;
}>(`/candidatures/importer`);

export const corrigerParLot = '/candidatures/corriger-par-lot';

export const lister = withFilters<{
  appelOffre?: string;
  periode?: string;
  statut?: 'classé' | 'éliminé';
  notifie?: 'notifie' | 'a-notifier';
}>(`/candidatures`);

export const exporterFournisseur = withFilters<{
  appelOffre?: string[];
  periode?: string;
  famille?: string;
  typeActionnariat?: string[];
}>(`/candidatures/export-fournisseurs`);

export const exporterCandidaturesNonNotifiées = withFilters<{
  appelOffre?: string[];
  periode?: string;
  famille?: string;
}>(`/candidatures/export`);

const candidatureRoute = createIdentifiantRoute('/candidatures');

export const détails = candidatureRoute();
export const corriger = candidatureRoute('/corriger');

export const prévisualiserAttestation = candidatureRoute('/previsualiser-attestation');
