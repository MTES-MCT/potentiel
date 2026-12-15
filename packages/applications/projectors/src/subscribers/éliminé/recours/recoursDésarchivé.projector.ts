import { Éliminé } from '@potentiel-domain/projet';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';

export const recoursDésarchivéProjector = async ({
  payload: { identifiantProjet, demandéLe, désarchivéLe },
}: Éliminé.Recours.RecoursDésarchivéEvent) => {
  await updateOneProjection<Éliminé.Recours.DemandeRecoursEntity>(
    `demande-recours|${identifiantProjet}#${demandéLe}`,
    {
      statut: Éliminé.Recours.StatutRecours.demandé.statut,
      miseÀJourLe: désarchivéLe,
      demande: { instruction: undefined },
    },
  );
  await updateOneProjection<Éliminé.Recours.RecoursEntity>(`recours|${identifiantProjet}`, {
    dernièreDemande: { date: demandéLe, statut: Éliminé.Recours.StatutRecours.demandé.statut },
  });
};
