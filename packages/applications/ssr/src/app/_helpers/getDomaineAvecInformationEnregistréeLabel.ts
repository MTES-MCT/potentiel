import { match } from 'ts-pattern';

export const domainesAvecInformationEnregistrée = [
  'actionnaire',
  'puissance',
  'représentant-légal',
  'fournisseur',
  'producteur',
  'nature-de-l-exploitation',
  'installateur',
  'lauréat',
  'dispositif-de-stockage',
] as const;

export const getDomaineAvecInformationEnregistréeLabel = (domaine: string) =>
  match(domaine)
    .with('actionnaire', () => 'actionnaire')
    .with('puissance', () => 'puissance')
    .with('représentant-légal', () => 'représentant légal')
    .with('fournisseur', () => 'fournisseur')
    .with('producteur', () => 'producteur')
    .with('nature-de-l-exploitation', () => 'nature de l’exploitation')
    .with('installateur', () => 'installateur')
    .with('lauréat', () => 'nom du projet')
    .with('dispositif-de-stockage', () => 'dispositif de stockage')
    .otherwise(() => 'Domaine non défini');
