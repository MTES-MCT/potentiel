import { Éliminé } from '@potentiel-domain/projet';
import { findProjection } from '@potentiel-infrastructure/pg-projection-read';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';
import { Option } from '@potentiel-libraries/monads';

export const recoursDésarchivéProjector = async ({
  payload: { identifiantProjet, désarchivéLe },
}: Éliminé.Recours.RecoursDésarchivéEvent) => {
  const recours = await findProjection<Éliminé.Recours.RecoursEntity>(
    `recours|${identifiantProjet}`,
  );
  if (Option.isNone(recours)) {
    throw new Error(`Recours non trouvé pour le projet ${identifiantProjet}`);
  }
  const demandéLe = recours.dernièreDemande.date;
  const demande = await findProjection<Éliminé.Recours.DemandeRecoursEntity>(
    `demande-recours|${identifiantProjet}#${demandéLe}`,
  );
  if (Option.isNone(demande)) {
    throw new Error(`Demande de recours non trouvée pour le projet ${identifiantProjet}`);
  }
  const statut = demande.demande.instruction
    ? Éliminé.Recours.StatutRecours.enInstruction.statut
    : Éliminé.Recours.StatutRecours.demandé.statut;
  await updateOneProjection<Éliminé.Recours.DemandeRecoursEntity>(
    `demande-recours|${identifiantProjet}#${demandéLe}`,
    {
      statut,
      miseÀJourLe: désarchivéLe,
    },
  );
  await updateOneProjection<Éliminé.Recours.RecoursEntity>(`recours|${identifiantProjet}`, {
    dernièreDemande: { statut },
  });
};
