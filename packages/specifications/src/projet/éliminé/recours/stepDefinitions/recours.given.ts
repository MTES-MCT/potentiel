import { type DataTable, Given as EtantDonné } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import { DateTime } from '@potentiel-domain/common';
import type { Éliminé } from '@potentiel-domain/projet';

import { convertFixtureFileToReadableStream } from '../../../../helpers/convertFixtureFileToReadable.js';
import type { PotentielWorld } from '../../../../potentiel.world.js';
import { accorderRecours } from './recours.when.js';

EtantDonné(
  /une (nouvelle )?demande de recours en cours pour le projet éliminé$/,
  async function (this: PotentielWorld, nouvelle: string | undefined) {
    if (nouvelle) {
      this.éliminéWorld.recoursWorld.reinitialiserEnDemande();
    }
    await créerDemandeRecours.call(this);
  },
);

EtantDonné(
  /une demande de recours en cours pour le projet éliminé avec :$/,
  async function (this: PotentielWorld, datatable: DataTable) {
    const exemple = datatable.rowsHash();
    await créerDemandeRecours.call(
      this,
      exemple['date de la demande']
        ? DateTime.convertirEnValueType(new Date(exemple['date de la demande'])).formatter()
        : undefined,
    );
  },
);

EtantDonné(
  /une demande de recours accordée pour le projet éliminé/,
  async function (this: PotentielWorld) {
    await créerDemandeRecours.call(this);
    await accorderRecours.call(this);
  },
);

EtantDonné(
  /une (nouvelle )?demande de recours rejetée pour le projet éliminé$/,
  async function (this: PotentielWorld, nouvelle: string | undefined) {
    if (nouvelle) {
      this.éliminéWorld.recoursWorld.reinitialiserEnDemande();
    }
    await créerDemandeRecours.call(this);
    await créerRejetDemandeRecours.call(this);
  },
);

EtantDonné(
  `une demande de recours en instruction pour le projet éliminé`,
  async function (this: PotentielWorld) {
    await créerDemandeRecours.call(this);
    await passerDemandeRecoursEnInstruction.call(this);
  },
);

EtantDonné(
  /une demande de recours annulée pour le projet éliminé/,
  async function (this: PotentielWorld) {
    await créerDemandeRecours.call(this);
    await créerAnnulationDemandeRecours.call(this);
  },
);

EtantDonné(
  /une (nouvelle )?demande de recours archivée pour le projet éliminé$/,
  async function (this: PotentielWorld, nouvelle: string | undefined) {
    if (nouvelle) {
      this.éliminéWorld.recoursWorld.reinitialiserEnDemande();
    }
    await créerDemandeRecours.call(this);
    await archiverDemandeRecours.call(this);
  },
);

async function créerDemandeRecours(this: PotentielWorld, dateDemande?: DateTime.RawType) {
  const identifiantProjet = this.éliminéWorld.identifiantProjet.formatter();

  const { raison, demandéLe, demandéPar, pièceJustificative } =
    this.éliminéWorld.recoursWorld.demanderRecoursFixture.créer({
      demandéPar: this.utilisateurWorld.porteurFixture.email,
      ...(dateDemande && { demandéLe: dateDemande }),
    });

  await mediator.send<Éliminé.Recours.DemanderRecoursUseCase>({
    type: 'Éliminé.Recours.UseCase.DemanderRecours',
    data: {
      identifiantProjetValue: identifiantProjet,
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
      raisonValue: raison,
      dateDemandeValue: demandéLe,
      identifiantUtilisateurValue: demandéPar,
    },
  });
}

async function archiverDemandeRecours(this: PotentielWorld) {
  const fixture = this.éliminéWorld.recoursWorld.archiverDemandeFixture.créer({
    archivéPar: this.utilisateurWorld.dgecFixture.email,
  });
  await mediator.send<Éliminé.Recours.ArchiverRecoursUseCase>({
    type: 'Éliminé.Recours.UseCase.ArchiverRecours',
    data: {
      identifiantProjetValue: this.éliminéWorld.identifiantProjet.formatter(),
      dateArchivageValue: fixture.archivéLe,
      identifiantUtilisateurValue: fixture.archivéPar,
    },
  });
}

async function créerRejetDemandeRecours(this: PotentielWorld) {
  const identifiantProjet = this.éliminéWorld.identifiantProjet.formatter();
  const {
    rejetéLe: rejetéeLe,
    rejetéPar: rejetéePar,
    réponseSignée,
  } = this.éliminéWorld.recoursWorld.rejeterRecoursFixture.créer({
    rejetéPar: this.utilisateurWorld.validateurFixture.email,
  });

  await mediator.send<Éliminé.Recours.RejeterRecoursUseCase>({
    type: 'Éliminé.Recours.UseCase.RejeterRecours',
    data: {
      identifiantProjetValue: identifiantProjet,
      réponseSignéeValue: convertFixtureFileToReadableStream(réponseSignée),
      dateRejetValue: rejetéeLe,
      identifiantUtilisateurValue: rejetéePar,
    },
  });
}

async function passerDemandeRecoursEnInstruction(this: PotentielWorld) {
  const identifiantProjet = this.éliminéWorld.identifiantProjet.formatter();

  const { passéEnInstructionLe, passéEnInstructionPar } =
    this.éliminéWorld.recoursWorld.passerRecoursEnInstructionFixture.créer({
      passéEnInstructionPar: this.utilisateurWorld.dgecFixture.email,
    });

  await mediator.send<Éliminé.Recours.PasserEnInstructionRecoursUseCase>({
    type: 'Éliminé.Recours.UseCase.PasserRecoursEnInstruction',
    data: {
      identifiantProjetValue: identifiantProjet,
      dateInstructionValue: passéEnInstructionLe,
      identifiantUtilisateurValue: passéEnInstructionPar,
    },
  });
}

async function créerAnnulationDemandeRecours(this: PotentielWorld) {
  const identifiantProjet = this.éliminéWorld.identifiantProjet.formatter();

  const { annuléLe, annuléPar } = this.éliminéWorld.recoursWorld.annulerRecoursFixture.créer({
    annuléPar: this.utilisateurWorld.porteurFixture.email,
  });

  await mediator.send<Éliminé.Recours.AnnulerRecoursUseCase>({
    type: 'Éliminé.Recours.UseCase.AnnulerRecours',
    data: {
      identifiantProjetValue: identifiantProjet,
      dateAnnulationValue: annuléLe,
      identifiantUtilisateurValue: annuléPar,
    },
  });
}
