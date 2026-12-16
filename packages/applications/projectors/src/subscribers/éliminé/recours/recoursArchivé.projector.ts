import { Éliminé } from '@potentiel-domain/projet';
import { findProjection } from '@potentiel-infrastructure/pg-projection-read';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';
import { Option } from '@potentiel-libraries/monads';

export const recoursArchivéProjector = async ({
  payload: { identifiantProjet, archivéLe },
}: Éliminé.Recours.RecoursArchivéEvent) => {
  const recours = await findProjection<Éliminé.Recours.RecoursEntity>(
    `recours|${identifiantProjet}`,
  );
  if (Option.isNone(recours)) {
    throw new Error(`Recours non trouvé pour le projet ${identifiantProjet}`);
  }
  await updateOneProjection<Éliminé.Recours.DemandeRecoursEntity>(
    `demande-recours|${identifiantProjet}#${recours.dernièreDemande.date}`,
    { statut: Éliminé.Recours.StatutRecours.archivé.statut, miseÀJourLe: archivéLe },
  );
  await updateOneProjection<Éliminé.Recours.RecoursEntity>(`recours|${identifiantProjet}`, {
    dernièreDemande: { statut: Éliminé.Recours.StatutRecours.archivé.statut },
  });
};
