import { mediator } from 'mediateur';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { match } from 'ts-pattern';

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

      // on a besoin du recours actuel uniquement si le recours est archivé,
      // afin de vérifier si c'est la dernière demande
      const recoursActuel = recours.statut.estArchivé()
        ? await mediator.send<Éliminé.Recours.ConsulterRecoursQuery>({
            type: 'Éliminé.Recours.Query.ConsulterRecours',
            data: { identifiantProjetValue: identifiantProjet },
          })
        : Option.none;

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
            rôle: utilisateur.rôle,
            statut: recours.statut.statut,
            estDernièreDemande:
              Option.isSome(recoursActuel) &&
              recoursActuel.dateDemande.estÉgaleÀ(recours.demande.demandéLe),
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
  rôle: Role.ValueType;
  statut: Éliminé.Recours.StatutRecours.RawType;
  estDernièreDemande: boolean;
  utilisateurEstInstructeur?: boolean;
};

const mapToActions = (props: MapToActionsProps): AvailableRecoursAction[] => {
  const actions = match(props)
    .returnType<AvailableRecoursAction[]>()
    .with({ statut: 'demandé' }, () => [
      'accorder',
      'rejeter',
      'passer-en-instruction',
      'annuler',
      'archiver',
    ])
    .with(
      {
        statut: 'en-instruction',
        utilisateurEstInstructeur: true,
      },
      () => ['accorder', 'rejeter', 'annuler', 'archiver'],
    )
    .with(
      {
        statut: 'en-instruction',
      },
      () => ['accorder', 'rejeter', 'annuler', 'archiver', 'reprendre-instruction'],
    )
    .with({ statut: 'archivé', estDernièreDemande: true }, () => ['désarchiver'])
    .otherwise(() => []);

  return actions.filter((action) =>
    props.rôle.aLaPermission(
      action === 'reprendre-instruction' ? 'recours.passer-en-instruction' : `recours.${action}`,
    ),
  );
};
