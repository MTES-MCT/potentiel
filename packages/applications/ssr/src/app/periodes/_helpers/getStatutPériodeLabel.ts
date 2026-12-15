import { match } from 'ts-pattern';

import type { Période } from '@potentiel-domain/periode';

export const getStatutPériodeLabel = (statut: Période.StatutPériode.RawType) =>
  match(statut)
    .with('en-attente-d-import', () => 'À importer')
    .with('import-initié', () => 'Import en cours')
    .with('importée', () => 'Importée')
    .with('notifiée', () => 'Notifiée')
    .with('partiellement-notifiée', () => 'Partiellement notifiée')
    .exhaustive();
