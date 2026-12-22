import { Args, Command } from '@oclif/core';

import { registerProjetUseCases } from '@potentiel-domain/projet';
import { getDossier } from '@potentiel-infrastructure/dn-api-client';
import { ProjetAdapter } from '@potentiel-infrastructure/domain-adapters';
import { Option } from '@potentiel-libraries/monads';

import { dnSchema } from '#helpers';

export class ImporterDossierCandidatureCommand extends Command {
  static args = {
    numéroDossier: Args.integer({ required: true }),
  };
  async init() {
    dnSchema.parse(process.env);

    registerProjetUseCases({
      getProjetAggregateRoot: ProjetAdapter.getProjetAggregateRootAdapter,
      enregistrerDocumentSubstitut: () => {
        throw new Error('not implemented');
      },
    });
  }

  async run() {
    const { args } = await this.parse(ImporterDossierCandidatureCommand);

    try {
      const dépôt = await getDossier(args.numéroDossier);
      console.log(JSON.stringify(dépôt, null, 2));

      if (Option.isSome(dépôt) && dépôt.dépôt.attestationConstitutionGf) {
        const attestationConstitutionGfContent = await new Response(
          dépôt.dépôt.attestationConstitutionGf.content,
        ).text();
        console.log(`Attestation Constitution GF OK (${attestationConstitutionGfContent.length}B)`);
      }
    } catch (e) {
      console.log(e);
    }
  }
}
