import { Éliminé } from '@potentiel-domain/projet';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';

export const recoursArchivéProjector = async ({
  payload: { identifiantProjet, demandéLe, archivéLe },
}: Éliminé.Recours.RecoursArchivéEvent) => {
  await updateOneProjection<Éliminé.Recours.DemandeRecoursEntity>(
    `demande-recours|${identifiantProjet}#${demandéLe}`,
    { statut: Éliminé.Recours.StatutRecours.archivé.statut, miseÀJourLe: archivéLe },
  );
  await updateOneProjection<Éliminé.Recours.RecoursEntity>(`recours|${identifiantProjet}`, {
    dernièreDemande: { statut: Éliminé.Recours.StatutRecours.archivé.statut },
  });
};
