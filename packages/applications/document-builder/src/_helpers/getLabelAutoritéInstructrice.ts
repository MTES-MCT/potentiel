import { match, P } from 'ts-pattern';

import type { Région } from '@potentiel-domain/utilisateur';

export const getLabelAutoritéInstructrice = (régionDreal?: Région.RawType) => {
  if (!régionDreal) {
    return `Direction générale de l’énergie et du climat 
      Direction de l’énergie
      
      Sous-direction du système électrique
et des énergies renouvelables`;
  }

  const régionDrealBaseTitle = `Direction Régionale de l’Environnement,
de l’Aménagement et du Logement`;

  return match(régionDreal)
    .with(
      P.union('Auvergne-Rhône-Alpes', 'Île-de-France', 'Hauts-de-France'),
      (régionDreal) => `${régionDrealBaseTitle} d'${régionDreal}`,
    )
    .otherwise((régionDreal) => `${régionDrealBaseTitle} de ${régionDreal}`);
};
