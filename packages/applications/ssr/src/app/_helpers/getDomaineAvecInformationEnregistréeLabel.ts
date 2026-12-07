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
    .with('siteDeProduction', () => 'site de production')
    .with('dispositifDeStockage', () => 'dispositif de stockage')
    .with('typologieInstallation', () => 'typologie de l’installation')
    .exhaustive();
