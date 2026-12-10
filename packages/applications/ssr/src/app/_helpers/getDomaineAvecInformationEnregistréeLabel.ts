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

export const getDomaineAvecInformationEnregistréeTitleLabel = (domaine: string) =>
  match(domaine)
    .with('actionnaire', () => `Changement d'actionnaire(s) du projet`)
    .with('puissance', () => 'Changement de puissance du projet')
    .with('représentant-légal', () => 'Changement de représentant légal du projet')
    .with('fournisseur', () => 'Changement de fournisseur du projet')
    .with('producteur', () => 'Changement de producteur du projet')
    .with('nature-de-l-exploitation', () => 'Changement de nature de l’exploitation du projet')
    .with('installateur', () => `Changement d'installateur du projet`)
    .with('lauréat', () => 'Changement de nom du projet')
    .with('dispositif-de-stockage', () => 'Changement de dispositif de stockage du projet')
    .otherwise(() => '!!!CHANGEMENT INCONNU!!!');
