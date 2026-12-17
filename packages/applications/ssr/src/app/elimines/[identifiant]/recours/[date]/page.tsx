import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { match, P } from 'ts-pattern';

import { mapToPlainObject } from '@potentiel-domain/core';
import { IdentifiantProjet, type Éliminé } from '@potentiel-domain/projet';
import type { Role } from '@potentiel-domain/utilisateur';
import { Option } from '@potentiel-libraries/monads';

import { decodeParameter } from '@/utils/decodeParameter';
import { PageWithErrorHandling } from '@/utils/PageWithErrorHandling';
import { withUtilisateur } from '@/utils/withUtilisateur';
import { mapToRecoursTimelineItemProps } from '../(historique)/mapToRecoursTimelineItemProps';
import { type AvailableRecoursAction, DétailsRecoursPage } from './DétailsRecours.page';

type PageProps = { params: Promise<{ identifiant: string; date: string }> };

export const metadata: Metadata = { title: `Détails du recours` };

export default async function Page(props: PageProps) {
  const params = await props.params;

  const { identifiant, date } = params;

  return PageWithErrorHandling(async () =>
    withUtilisateur(async (utilisateur) => {
      const identifiantProjet = IdentifiantProjet.convertirEnValueType(
        decodeParameter(identifiant),
      ).formatter();
      const dateDemande = decodeParameter(date);

      const recours = await mediator.send<Éliminé.Recours.ConsulterDemandeRecoursQuery>({
        type: 'Éliminé.Recours.Query.ConsulterDemandeRecours',
        data: {
          identifiantProjetValue: identifiantProjet,
          dateDemandeValue: dateDemande,
        },
      });

      if (Option.isNone(recours)) {
        return notFound();
      }

      const historique = await mediator.send<Éliminé.Recours.ListerHistoriqueRecoursProjetQuery>({
        type: 'Éliminé.Query.ListerHistoriqueRecoursProjet',
        data: {
          identifiantProjet,
        },
      });

      const utilisateurEstInstructeur =
        recours.demande.instruction?.passéEnInstructionPar.estÉgaleÀ(
          utilisateur.identifiantUtilisateur,
        );

      return (
        <DétailsRecoursPage
          recours={mapToPlainObject(recours)}
          identifiantProjet={identifiantProjet}
          actions={mapToActions({
            role: utilisateur.rôle.nom,
            statut: recours.statut.statut,
            utilisateurEstInstructeur,
          })}
          historique={historique.items.map((item) =>
            mapToRecoursTimelineItemProps(
              item,
              utilisateur.rôle.aLaPermission('recours.consulter.détail'),
            ),
          )}
        />
      );
    }),
  );
}

type MapToActionsProps = {
  role: Role.RawType;
  statut: Éliminé.Recours.StatutRecours.RawType;
  utilisateurEstInstructeur?: boolean;
};

const mapToActions = (props: MapToActionsProps) =>
  match(props)
    .returnType<ReadonlyArray<AvailableRecoursAction>>()
    .with(
      {
        role: P.union('dgec', 'dgec-validateur'),
        statut: 'demandé',
      },
      () => ['accorder', 'rejeter', 'passer-en-instruction'],
    )
    .with(
      {
        role: P.union('dgec', 'dgec-validateur'),
        statut: 'en-instruction',
        utilisateurEstInstructeur: true,
      },
      () => ['accorder', 'rejeter'],
    )
    .with(
      {
        role: P.union('dgec', 'dgec-validateur'),
        statut: 'en-instruction',
      },
      () => ['accorder', 'rejeter', 'reprendre-instruction'],
    )
    .with(
      {
        role: 'porteur-projet',
        statut: P.union('demandé', 'en-instruction'),
      },
      () => ['annuler'],
    )
    .otherwise(() => []);
