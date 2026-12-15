import { type Message, type MessageHandler, mediator } from 'mediateur';

import { DateTime, Email } from '@potentiel-domain/common';
import type { Find } from '@potentiel-domain/entity';
import { Option } from '@potentiel-libraries/monads';

import { type DocumentProjet, IdentifiantProjet } from '#projet';
import type { DemandeRecoursEntity } from '../demandeRecours.entity.js';
import { AutoritéCompétente, DocumentRecours } from '../index.js';
import * as StatutRecours from '../statutRecours.valueType.js';

export type ConsulterDemandeRecoursReadModel = {
  identifiantProjet: IdentifiantProjet.ValueType;
  statut: StatutRecours.ValueType;
  autoritéCompétente: AutoritéCompétente.ValueType;
  archivée: boolean;
  demande: {
    raison: string;
    pièceJustificative: DocumentProjet.ValueType;
    demandéLe: DateTime.ValueType;
    demandéPar: Email.ValueType;
    instruction?: {
      passéEnInstructionLe: DateTime.ValueType;
      passéEnInstructionPar: Email.ValueType;
    };
    accord?: {
      accordéLe: DateTime.ValueType;
      accordéPar: Email.ValueType;
      réponseSignée: DocumentProjet.ValueType;
    };
    rejet?: {
      rejetéLe: DateTime.ValueType;
      rejetéPar: Email.ValueType;
      réponseSignée: DocumentProjet.ValueType;
    };
  };
};

export type ConsulterDemandeRecoursQuery = Message<
  'Éliminé.Recours.Query.ConsulterDemandeRecours',
  {
    identifiantProjetValue: string;
    dateDemandeValue: string;
  },
  Option.Type<ConsulterDemandeRecoursReadModel>
>;

export type ConsulterDemandeRecoursDependencies = {
  find: Find;
};

export const registerConsulterDemandeRecoursQuery = ({
  find,
}: ConsulterDemandeRecoursDependencies) => {
  const handler: MessageHandler<ConsulterDemandeRecoursQuery> = async ({
    identifiantProjetValue,
    dateDemandeValue,
  }) => {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(identifiantProjetValue);
    const result = await find<DemandeRecoursEntity>(
      `demande-recours|${identifiantProjet.formatter()}#${dateDemandeValue}`,
    );

    return Option.match(result).some(mapToReadModel).none();
  };
  mediator.register('Éliminé.Recours.Query.ConsulterDemandeRecours', handler);
};

const mapToReadModel = (result: DemandeRecoursEntity) => {
  const identifiantProjet = IdentifiantProjet.convertirEnValueType(
    result.identifiantProjet,
  ).formatter();

  return {
    identifiantProjet: IdentifiantProjet.convertirEnValueType(result.identifiantProjet),
    statut: StatutRecours.convertirEnValueType(result.statut),
    autoritéCompétente: AutoritéCompétente.convertirEnValueType(result.autoritéCompétente),
    archivée: result.archivée === true,
    demande: {
      demandéLe: DateTime.convertirEnValueType(result.demande.demandéLe),
      demandéPar: Email.convertirEnValueType(result.demande.demandéPar),
      raison: result.demande.raison,
      pièceJustificative: DocumentRecours.pièceJustificative({
        identifiantProjet,
        demandéLe: DateTime.convertirEnValueType(result.demande.demandéLe).formatter(),
        pièceJustificative: result.demande.pièceJustificative,
      }),
      instruction: result.demande.instruction
        ? {
            passéEnInstructionLe: DateTime.convertirEnValueType(
              result.demande.instruction.passéEnInstructionLe,
            ),
            passéEnInstructionPar: Email.convertirEnValueType(
              result.demande.instruction.passéEnInstructionPar,
            ),
          }
        : undefined,
      accord: result.demande.accord
        ? {
            accordéLe: DateTime.convertirEnValueType(result.demande.accord.accordéLe),
            accordéPar: Email.convertirEnValueType(result.demande.accord.accordéPar),
            réponseSignée: DocumentRecours.recoursAccordé({
              identifiantProjet,
              dateRéponseSignée: DateTime.convertirEnValueType(
                result.demande.accord.dateRéponseSignée ?? result.demande.accord.accordéLe,
              ).formatter(),
              réponseSignée: { format: result.demande.accord.réponseSignée.format },
            }),
          }
        : undefined,
      rejet: result.demande.rejet
        ? {
            rejetéLe: DateTime.convertirEnValueType(result.demande.rejet.rejetéLe),
            rejetéPar: Email.convertirEnValueType(result.demande.rejet.rejetéPar),
            réponseSignée: DocumentRecours.recoursRejeté({
              identifiantProjet,
              rejetéLe: DateTime.convertirEnValueType(result.demande.rejet.rejetéLe).formatter(),
              réponseSignée: { format: result.demande.rejet.réponseSignée.format },
            }),
          }
        : undefined,
    },
  };
};
