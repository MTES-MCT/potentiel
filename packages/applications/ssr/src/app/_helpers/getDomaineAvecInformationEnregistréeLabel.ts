import { match } from 'ts-pattern';

// lister event
// otherwise => en dev je throw, sinon j'affiche "" ou R
export const getDomaineAvecInformationEnregistréeLabel = (domaine: string) =>
  match(domaine)
    .with('actionnaire', () => 'Actionnaire')
    .with('puissance', () => 'Puissance')
    .with('représentant-légal', () => 'Représentant légal')
    .with('fournisseur', () => 'Fournisseur')
    .with('producteur', () => 'Producteur')
    .with('nature-de-l-exploitation', () => 'Nature de l’exploitation')
    .with('installateur', () => 'Installateur')
    .with('nom-projet', () => 'Nom du projet')
    .with('dispositif-de-stockage', () => 'Dispositif de stockage')
    .otherwise(() => '!!!DOMAINE INCONNU!!!');

export const getDomaineAvecInformationEnregistréeTitleLabel = (domaine: string) =>
  match(domaine)
    .with('actionnaire', () => `Changement d'actionnaire(s) du projet`)
    .with('puissance', () => 'Changement de puissance du projet')
    .with('représentant-légal', () => 'Changement de représentant légal du projet')
    .with('fournisseur', () => 'Changement de fournisseur du projet')
    .with('producteur', () => 'Changement de producteur du projet')
    .with('nature-de-l-exploitation', () => 'Changement de nature de l’exploitation du projet')
    .with('installateur', () => `Changement d'installateur du projet`)
    .with('nom-projet', () => 'Changement de nom du projet')
    .with('dispositif-de-stockage', () => 'Changement de dispositif de stockage du projet')
    .otherwise(() => '!!!CHANGEMENT INCONNU!!!');
