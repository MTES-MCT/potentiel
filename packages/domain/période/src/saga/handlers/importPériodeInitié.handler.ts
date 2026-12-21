import { mediator } from 'mediateur';

import type { AppelOffre } from '@potentiel-domain/appel-offre';
import { DateTime, Email } from '@potentiel-domain/common';
import { InvalidOperationError } from '@potentiel-domain/core';
import { Candidature, type Document, IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import { Période } from '../../index.js';
import type { RécupérerCandidaturesÀImporterPort } from '../../port/index.js';
import { IdentifiantPériode, type ImportPériodeInitiéEvent } from '../../période.js';
import { cleanKeys } from './helpers/cleanKeys.js';

type HandleImportPériodeInitiéProps = {
  event: ImportPériodeInitiéEvent;
  récupérerCandidaturesÀImporter: RécupérerCandidaturesÀImporterPort;
  récupererConstitutionGarantiesFinancières: Lauréat.GarantiesFinancières.RécupererConstitutionGarantiesFinancièresPort;
};

export const handleImportPériodeInitié = async ({
  event: {
    payload: { identifiantPériode, initiéLe, initiéPar, instruction },
  },
  récupererConstitutionGarantiesFinancières,
  récupérerCandidaturesÀImporter,
}: HandleImportPériodeInitiéProps) => {
  const erreurs: Array<{ numéroCRE: string; error: string }> = [];
  const typeImport: AppelOffre.Periode['typeImport'] = 'démarche-numérique';

  const { démarcheId, dossiers } = await récupérerCandidaturesÀImporter({
    référenceDUnDossierDeLaDémarche: Number(instruction[0].numéroCRE),
  });

  const { appelOffre, période } =
    Période.IdentifiantPériode.convertirEnValueType(identifiantPériode);

  for (const instructionProjet of instruction) {
    try {
      const dossier = dossiers.find((d) => d.numéroDN.toString() === instructionProjet.numéroCRE);
      if (!dossier) {
        throw new InvalidOperationError(
          `Le dossier${instructionProjet.numéroCRE} n'a pas pu être importé depuis Démarche Numérique`,
        );
      }

      const identifiantProjet = IdentifiantProjet.bind({
        appelOffre,
        période,
        famille: dossier.famille?.toString() ?? '',
        numéroCRE: instructionProjet.numéroCRE,
      });

      const constitutionGarantiesFinancières = await récupererConstitutionGarantiesFinancières({
        identifiantProjet,
        fichiers: dossier.fichiers.garantiesFinancières,
      });

      const dépôt = Candidature.Dépôt.validerEtConvertirEnValueType({
        ...dossier.dépôt,
        ...(constitutionGarantiesFinancières?.attestation && {
          attestationConstitutionGf: constitutionGarantiesFinancières.attestation,
        }),
      });

      if (dépôt.garantiesFinancières?.constitution && constitutionGarantiesFinancières) {
        await mediator.send<Document.EnregistrerDocumentProjetCommand>({
          type: 'Document.Command.EnregistrerDocumentProjet',
          data: {
            documentProjet:
              Lauréat.GarantiesFinancières.DocumentGarantiesFinancières.attestationActuelle({
                identifiantProjet: identifiantProjet.formatter(),
                dateConstitution: dépôt.garantiesFinancières.constitution.date.formatter(),
                attestation: constitutionGarantiesFinancières.attestation,
              }),
            content: constitutionGarantiesFinancières.attestation.content,
          },
        });
      }

      await mediator.send<Candidature.ImporterCandidatureUseCase>({
        type: 'Candidature.UseCase.ImporterCandidature',
        data: {
          identifiantProjetValue: identifiantProjet.formatter(),
          dépôtValue: dépôt.formatter(),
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
          numéroCRE: instructionProjet.numéroCRE,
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
        numéroCRE: p.numéroCRE,
        motif: p.error,
      })),
    },
  });
};
