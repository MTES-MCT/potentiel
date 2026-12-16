import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import { ListeFournisseurs } from '@/app/laureats/[identifiant]/fournisseur/changement/ListeFournisseurs';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToFournisseurModifiéTimelineItemProps = (
  event: Lauréat.Fournisseur.FournisseurModifiéEvent,
): TimelineItemProps => {
  const {
    identifiantProjet,
    pièceJustificative,
    modifiéLe,
    modifiéPar,
    évaluationCarboneSimplifiée,
    fournisseurs,
    raison,
  } = event.payload;
  return {
    date: modifiéLe,
    title: 'Fournisseur modifié',
    actor: modifiéPar,
    file: pièceJustificative && {
      document: Lauréat.Fournisseur.DocumentFournisseur.pièceJustificative({
        identifiantProjet,
        enregistréLe: modifiéLe,
        pièceJustificative: {
          format: pièceJustificative.format,
        },
      }),
      ariaLabel: `Télécharger le document joint au changement de fournisseur enregistré le ${formatDateToText({ date: modifiéLe, formatLong: true })}`,
    },
    details: (
      <div className="flex flex-col gap-2">
        {évaluationCarboneSimplifiée !== undefined && (
          <div>
            Nouvelle évaluation carbone simplifiée :{' '}
            <span className="font-semibold">{évaluationCarboneSimplifiée} kg eq CO2/kWc</span>
          </div>
        )}
        {fournisseurs && (
          <div>
            Nouvelle liste de fournisseurs :{' '}
            <ListeFournisseurs
              fournisseurs={fournisseurs.map(Lauréat.Fournisseur.Fournisseur.convertirEnValueType)}
            />{' '}
          </div>
        )}
      </div>
    ),
    reason: raison,
  };
};
