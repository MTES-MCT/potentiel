import { withFilters } from '../_helpers/withFilters.js';
import { encodeParameter } from '../encodeParameter.js';

export const lister = withFilters<{
  appelOffre?: string;
  statut?: Array<string>;
}>(`/periodes`);

export const exporterSynthèsePériode = withFilters<{
  appelOffre: string;
  periode: string;
  type: 'laureat' | 'candidature';
}>(`/periodes/telecharger-synthese-periode`);

export const consulter = (identifiant: string) => `/periodes/${encodeParameter(identifiant)}`;
