import { match } from 'ts-pattern';

import type { AppelOffre } from '@potentiel-domain/appel-offre';

export const getDomaineAvecInformationEnregistréeLabel = (
  domaine: AppelOffre.DomainesAvecInformationEnregistrée,
) =>
  match(domaine)
    .with('actionnaire', () => 'actionnaire')
    .with('puissance', () => 'puissance')
    .with('représentantLégal', () => 'représentant légal')
    .with('fournisseur', () => 'fournisseur')
    .with('producteur', () => 'producteur')
    .with('natureDeLExploitation', () => 'nature de l’exploitation')
    .with('installateur', () => 'installateur')
    .with('nomProjet', () => 'nom du projet')
    .with('dispositifDeStockage', () => 'dispositif de stockage')
    .exhaustive();
