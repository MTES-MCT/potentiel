import type { Lauréat } from '@potentiel-domain/projet';
import { findProjection } from '@potentiel-infrastructure/pg-projection-read';
import { updateOneProjection } from '@potentiel-infrastructure/pg-projection-write';
import { Option } from '@potentiel-libraries/monads';

export const abandonDésarchivéProjector = async ({
  payload: { identifiantProjet, désarchivéLe },
}: Lauréat.Abandon.AbandonDésarchivéEvent) => {
  const abandon = await findProjection<Lauréat.Abandon.AbandonEntity>(
    `abandon|${identifiantProjet}`,
  );
  if (Option.isNone(abandon)) {
    throw new Error(`Abandon non trouvé pour le projet ${identifiantProjet}`);
  }
  const id = `demande-abandon|${identifiantProjet}#${abandon.dernièreDemande.date}` as const;
  const demande = await findProjection<Lauréat.Abandon.DemandeAbandonEntity>(id);
  if (Option.isNone(demande)) {
    throw new Error(`Demande d'abandon non trouvée pour le projet ${identifiantProjet}`);
  }
  const statut = demande.demande.confirmation
    ? demande.demande.confirmation.confirméLe
      ? 'confirmé'
      : 'confirmation-demandée'
    : demande.demande.instruction
      ? 'en-instruction'
      : 'demandé';
  await updateOneProjection<Lauréat.Abandon.DemandeAbandonEntity>(id, {
    statut,
    miseÀJourLe: désarchivéLe,
  });
  await updateOneProjection<Lauréat.Abandon.AbandonEntity>(`abandon|${identifiantProjet}`, {
    dernièreDemande: { statut },
  });
};
