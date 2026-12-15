import { Where } from '@potentiel-domain/entity';
import type { Éliminé } from '@potentiel-domain/projet';
import { updateManyProjections } from '@potentiel-infrastructure/pg-projection-write';

export const recoursDésarchivéProjector = async ({
  payload: { identifiantProjet },
}: Éliminé.Recours.RecoursDésarchivéEvent) => {
  await updateManyProjections<Éliminé.Recours.DemandeRecoursEntity>(
    `demande-recours`,
    {
      identifiantProjet: Where.equal(identifiantProjet),
      statut: Where.matchAny(Éliminé.Recours.StatutRecours.statutsEnCours),
    },
    { archivée: false },
  );
};
