'use client';

import Notice from '@codegouvfr/react-dsfr/Notice';

import type { DétailPériodeProps } from './DétailPériode';

type InfoProjetsEnErreurProps = { projetsEnErreur: DétailPériodeProps['projetsEnErreur'] };

export const InfoProjetsEnErreur = ({ projetsEnErreur }: InfoProjetsEnErreurProps) => {
  return (
    <Notice
      title={
        projetsEnErreur.length === 1
          ? "Une candidature n'a pas pu être importée."
          : `${projetsEnErreur.length} candidatures n'ont pas pu être importées.`
      }
      severity="warning"
      description={`${
        projetsEnErreur.length === 1
          ? 'Référence du dossier concerné'
          : 'Références des dossiers concernés'
      } : ${projetsEnErreur.slice(0, 10).join(', ')}${
        projetsEnErreur.length > 10 ? ', ..' : ''
      }. Veuillez contacter un administrateur.`}
    ></Notice>
  );
};
