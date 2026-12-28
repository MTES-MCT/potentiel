import { match, P } from 'ts-pattern';

import type { Région } from '@potentiel-domain/utilisateur';

type GetInfosAutoritéCompétence = (régionDreal?: Région.RawType) => {
  nomAutoriteCompetente: string;
  serviceAutoriteCompetente: string;
};

export const getInfosAutoritéCompétence: GetInfosAutoritéCompétence = (régionDreal) => {
  if (!régionDreal) {
    return {
      nomAutoriteCompetente: `Direction générale de l’énergie et du climat 
      Direction de l’énergie`,
      serviceAutoriteCompetente: `Sous-direction du système électrique
et des énergies renouvelables`,
    };
  }

  return {
    nomAutoriteCompetente: `Direction Régionale de l’Environnement,
de l’Aménagement et du Logement ${match(régionDreal)
      .with('Hauts-de-France', (région) => région)
      .with(P.union('Auvergne-Rhône-Alpes', 'Île-de-France'), (région) => `d'${région}`)
      .otherwise((région) => `de ${région}`)}`,
    serviceAutoriteCompetente: '',
  };
};
