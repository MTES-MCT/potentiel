import type { FC } from 'react';

import type { PlainType } from '@potentiel-domain/core';
import { Candidature, Document } from '@potentiel-domain/projet';

import { NotificationBadge } from '@/components/molecules/candidature/NotificationBadge';
import { StatutCandidatureBadge } from '@/components/molecules/candidature/StatutCandidatureBadge';
import { ProjectListItem } from '@/components/molecules/projet/liste/ProjectListItem';
import { getCandidatureListActions } from '../_helpers';
import { CandidatureListItemActions } from './CandidatureListItemActions';

export type CandidatureListItemProps = PlainType<
  Candidature.ListerCandidaturesReadModel['items'][number]
>;

export const CandidatureListItem: FC<CandidatureListItemProps> = ({
  identifiantProjet,
  nomProjet,
  localité,
  nomCandidat,
  emailContact,
  nomReprésentantLégal,
  puissance,
  unitéPuissance,
  prixReference,
  evaluationCarboneSimplifiée,
  typeActionnariat,
  attestation,
  estNotifiée,
  statut,
  technologie,
}) => (
  <ProjectListItem
    identifiantProjet={identifiantProjet}
    nomProjet={nomProjet}
    localité={localité}
    producteur={nomCandidat}
    email={emailContact}
    nomReprésentantLégal={nomReprésentantLégal}
    puissance={{
      valeur: puissance,
      unité: unitéPuissance,
    }}
    prixReference={prixReference}
    evaluationCarboneSimplifiée={evaluationCarboneSimplifiée}
    typeActionnariat={typeActionnariat}
    actions={
      <CandidatureListItemActions
        identifiantProjet={identifiantProjet}
        nomProjet={nomProjet}
        actions={getCandidatureListActions({
          attestation: attestation && Document.DocumentProjet.bind(attestation).formatter(),
          estNotifiée,
        })}
        statutCandidature={statut.statut}
      />
    }
    statutBadge={
      <>
        <StatutCandidatureBadge statut={Candidature.StatutCandidature.bind(statut).formatter()} />
        {estNotifiée !== undefined && <NotificationBadge estNotifié={estNotifiée} />}
      </>
    }
    technologie={technologie}
  />
);
