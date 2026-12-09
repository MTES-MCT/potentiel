import { match } from 'ts-pattern';

export const getDomaineAvecInformationEnregistréeLabel = (domaine: string) =>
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
    .otherwise(() => 'Domaine non défini');
