import { Routes } from '@potentiel-applications/routes';
import { Lauréat } from '@potentiel-domain/projet';

import { formatDateToText } from '@/app/_helpers';
import { ListeFournisseurs } from '@/app/laureats/[identifiant]/fournisseur/changement/ListeFournisseurs';
import type { TimelineItemProps } from '@/components/organisms/timeline';

export const mapToChangementFournisseurEnregistréTimelineItemProps = (
  event: Lauréat.Fournisseur.ChangementFournisseurEnregistréEvent,
  permissionConsulterChangement: boolean,
): TimelineItemProps => {
  const {
    enregistréLe,
    enregistréPar,
    identifiantProjet,
    pièceJustificative,
    évaluationCarboneSimplifiée,
    fournisseurs,
    raison,
  } = event.payload;

  return {
    date: enregistréLe,
    title: 'Fournisseur modifié',
    actor: enregistréPar,
    file: {
      document: Lauréat.Fournisseur.DocumentFournisseur.pièceJustificative({
        identifiantProjet,
        enregistréLe,
        pièceJustificative: {
          format: pièceJustificative.format,
        },
      }),
      ariaLabel: `Télécharger le document joint au changement de fournisseur en date du ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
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
    link: permissionConsulterChangement
      ? {
          url: Routes.Fournisseur.changement.détails(identifiantProjet, enregistréLe),
          label: 'Détail du changement',
          ariaLabel: `Détail du changement de fournisseur enregistré le ${formatDateToText({ date: enregistréLe, formatLong: true })}`,
        }
      : undefined,
  };
};
