import type { FC } from 'react';

import type { PlainType } from '@potentiel-domain/core';
import type { Candidature, Lauréat } from '@potentiel-domain/projet';

import { typeFournisseurLabel } from './typeFournisseurLabel';

export type ListeFournisseursProps = {
  fournisseurs: PlainType<Array<Lauréat.Fournisseur.Fournisseur.ValueType>>;
};

export const ListeFournisseurs: FC<ListeFournisseursProps> = ({ fournisseurs }) => {
  if (fournisseurs.length === 0) {
    return <div>Aucun fournisseur renseigné</div>;
  }

  const fournisseursParType = Object.groupBy(
    fournisseurs,
    (fournisseur) => fournisseur.typeFournisseur.typeFournisseur,
  ) as Record<Candidature.TypeFournisseur.RawType, typeof fournisseurs>;

  return (
    <ul className="list-disc pl-4">
      {Object.entries(fournisseursParType).map(([typeFournisseur, fournisseurs]) => (
        <li key={typeFournisseur}>
          {typeFournisseurLabel[typeFournisseur as Candidature.TypeFournisseur.RawType]} :{' '}
          {fournisseurs
            .map(({ nomDuFabricant, lieuDeFabrication }) =>
              lieuDeFabrication ? `${nomDuFabricant} (${lieuDeFabrication})` : nomDuFabricant,
            )
            .join(', ')}
        </li>
      ))}
    </ul>
  );
};
