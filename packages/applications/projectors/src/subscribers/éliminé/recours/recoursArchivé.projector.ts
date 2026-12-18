import { Where } from '@potentiel-domain/entity';
import { Éliminé } from '@potentiel-domain/projet';
import {
  updateManyProjections,
  updateOneProjection,
} from '@potentiel-infrastructure/pg-projection-write';

export const recoursArchivéProjector = async ({
  payload: { identifiantProjet, archivéLe },
}: Éliminé.Recours.RecoursArchivéEvent) => {
  await updateManyProjections<Éliminé.Recours.DemandeRecoursEntity>(
    'demande-recours',
    {
      identifiantProjet: Where.equal(identifiantProjet),
      statut: Where.matchAny(Éliminé.Recours.StatutRecours.statutsEnCours),
    },
    { statut: Éliminé.Recours.StatutRecours.archivé.statut, miseÀJourLe: archivéLe },
  );
  await updateOneProjection<Éliminé.Recours.RecoursEntity>(`recours|${identifiantProjet}`, {
    dernièreDemande: { statut: Éliminé.Recours.StatutRecours.archivé.statut },
  });
};
