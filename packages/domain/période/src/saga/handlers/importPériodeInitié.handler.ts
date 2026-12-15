import { mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import { InvalidOperationError } from '@potentiel-domain/core';
import { Candidature, IdentifiantProjet } from '@potentiel-domain/projet';

import type { Période } from '../../index.js';
import type { RécupérerCandidaturesÀImporterPort } from '../../port/index.js';
import { IdentifiantPériode, type ImportPériodeInitiéEvent } from '../../période.js';
import { cleanKeys } from './helpers/cleanKeys.js';

export const handleImportPériodeInitié = async (
  { payload: { initiéLe, initiéPar, instruction, identifiantPériode } }: ImportPériodeInitiéEvent,
  récupérerCandidaturesÀImporter: RécupérerCandidaturesÀImporterPort,
) => {
  const erreurs: Array<{ identifiantProjet: IdentifiantProjet.RawType; error: string }> = [];
  const typeImport: AppelOffre.Periode['typeImport'] = 'démarche-numérique';

  const { démarcheId, dossiers } = await récupérerCandidaturesÀImporter({
    référenceDUnDossierDeLaDémarche: Number(
      IdentifiantProjet.convertirEnValueType(instruction[0].identifiantProjet).numéroCRE,
    ),
  });

  for (const instructionProjet of instruction) {
    const identifiantProjet = IdentifiantProjet.convertirEnValueType(
      instructionProjet.identifiantProjet,
    );
    try {
      const dossier = dossiers.find((d) => d.numéroDN.toString() === identifiantProjet.numéroCRE);
      if (!dossier) {
        throw new InvalidOperationError(
          `Le dossier du projet ${instructionProjet.identifiantProjet} n'a pas pu être importé depuis Démarche Numérique`,
        );
      }

      await mediator.send<Candidature.ImporterCandidatureUseCase>({
        type: 'Candidature.UseCase.ImporterCandidature',
        data: {
          identifiantProjetValue: identifiantProjet.formatter(),
          dépôtValue: Candidature.Dépôt.validerEtConvertirEnValueType(dossier.dépôt).formatter(),
          détailsValue: {
            ...cleanKeys(dossier.détails),
            typeImport,
            demarcheId: démarcheId,
          },
          instructionValue:
            Candidature.Instruction.convertirEnValueType(instructionProjet).formatter(),
          importéLe: initiéLe,
          importéPar: initiéPar,
        },
      });
    } catch (error) {
      if (!(error instanceof Candidature.CandidatureDéjàImportéeError)) {
        erreurs.push({
          identifiantProjet: identifiantProjet.formatter(),
          error:
            error instanceof AggregateError
              ? error.errors
                  .map((err) => (err instanceof Error ? err.message : String(err)))
                  .join('. ')
              : error instanceof Error
                ? error.message
                : "Impossible d'importer la candidature",
        });
      }
    }
  }

  await mediator.send<Période.ImporterPériodeCommand>({
    type: 'Période.Command.ImporterPériode',
    data: {
      identifiantPériode: IdentifiantPériode.convertirEnValueType(identifiantPériode),
      importéLe: DateTime.convertirEnValueType(initiéLe),
      importéPar: Email.convertirEnValueType(initiéPar),
      projetsEnErreur: erreurs.map((p) => ({
        identifiantProjet: IdentifiantProjet.convertirEnValueType(p.identifiantProjet),
        motif: p.error,
      })),
    },
  });
};
