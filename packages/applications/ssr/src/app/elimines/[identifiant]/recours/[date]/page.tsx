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
};

const mapToActions = ({
  rôle,
  statut,
  estDernièreDemande,
}: MapToActionsProps): ReadonlyArray<AvailableRecoursAction> => {
  const actions = match({ role: rôle.nom, statut: statut })
    .returnType<AvailableRecoursAction[]>()
    .with(
      {
        role: 'dgec',
        statut: 'demandé',
      },
      {
        role: 'dgec-validateur',
        statut: 'demandé',
      },
      () => ['accorder', 'rejeter', 'passer-en-instruction'],
    )
    .with(
      {
        role: 'dgec',
        statut: 'en-instruction',
      },
      {
        role: 'dgec-validateur',
        statut: 'en-instruction',
      },
      () => ['accorder', 'rejeter', 'reprendre-instruction'],
    )
    .with(
      {
        role: 'porteur-projet',
        statut: 'demandé',
      },
      {
        role: 'porteur-projet',
        statut: 'en-instruction',
      },
      () => ['annuler'],
    )
    .otherwise(() => []);

  if (statut === 'archivé' && estDernièreDemande && rôle.aLaPermission('recours.désarchiver')) {
    actions.push('désarchiver');
  }
  if (rôle.aLaPermission('recours.archiver') && ['demandé', 'en-instruction'].includes(statut)) {
    actions.push('archiver');
  }
  return actions;
};
