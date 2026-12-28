import { faker } from '@faker-js/faker';
import { mediator } from 'mediateur';

import type { Lauréat } from '@potentiel-domain/projet';

import { convertFixtureFileToReadableStream, type StepHelper } from '#helpers';
import type { ArchiverDemandeFixture } from '../../../fixtures/archiverDemande.fixture.js';
import type { AccorderAbandonFixture } from '../fixtures/accorderAbandon.fixture.js';
import type { AnnulerAbandonFixture } from '../fixtures/annulerAbandon.fixture.js';
import type { ConfirmerAbandonFixture } from '../fixtures/confirmerAbandon.fixture.js';
import type { DemanderAbandonFixture } from '../fixtures/demanderAbandon.fixture.js';
import type { DemanderConfirmationAbandonFixture } from '../fixtures/demanderConfirmationAbandon.fixture.js';
import type { DemanderPreuveRecandidatureAbandonFixture } from '../fixtures/demanderPreuveRecandidature.fixture.js';
import type { RejeterAbandonFixture } from '../fixtures/rejeterAbandonFixture.js';
import type { TransmettrePreuveRecandidatureAbandonFixture } from '../fixtures/transmettrePreuveRecandidatureAbandon.fixture.js';

export const demanderAbandon: StepHelper<DemanderAbandonFixture, {}, 'identifiantProjet'> = async (
  world,
  props,
) => {
  const identifiantProjet = world.lauréatWorld.identifiantProjet.formatter();
  const { raison, demandéLe, demandéPar, pièceJustificative, estPPA } =
    world.lauréatWorld.abandonWorld.demanderAbandonFixture.créer({
      demandéPar: world.utilisateurWorld.porteurFixture.email,
      identifiantProjet,
      ...props,
    });

  if (pièceJustificative) {
    await mediator.send<Lauréat.Abandon.DemanderAbandonUseCase>({
      type: 'Lauréat.Abandon.UseCase.DemanderAbandon',
      data: {
        identifiantProjetValue: identifiantProjet,
        pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
        raisonValue: raison,
        dateDemandeValue: demandéLe,
        identifiantUtilisateurValue: demandéPar,
        ppaSignaléValue: estPPA ? true : undefined,
      },
    });
  } else {
    throw new Error('FIXTURE : La pièce justificative est désormais obligatoire');
  }
};

export const accorderAbandon: StepHelper<
  AccorderAbandonFixture,
  { rôle: 'dgec' | 'dreal' }
> = async (world, { rôle, ...props }) => {
  const identifiantProjet = world.lauréatWorld.identifiantProjet.formatter();
  const { demandéLe, recandidature } = world.lauréatWorld.abandonWorld.demanderAbandonFixture;

  const {
    accordéLe,
    accordéePar,
    réponseSignée,
    PPAAnnulé,
    PPASignalé,
    accorderMainlevéeGarantiesFinancières,
  } = world.lauréatWorld.abandonWorld.accorderAbandonFixture.créer({
    accordéePar: world.utilisateurWorld.récupérerEmailSelonRôle(rôle),
    // dans le contexte d'une recandidature, l'accord a forcément été fait avant le 31/03/2025
    ...(!props && recandidature
      ? { accordéLe: faker.date.between({ from: demandéLe, to: '2025-03-31' }).toISOString() }
      : {}),
    ...props,
  });

  if (accorderMainlevéeGarantiesFinancières) {
    world.lauréatWorld.garantiesFinancièresWorld.mainlevée.accorder.créer({
      accordéLe,
      accordéPar: accordéePar,
      motif: 'projet-abandonné',
      courrierAccord: réponseSignée,
    });
  }

  await mediator.send<Lauréat.Abandon.AccorderAbandonUseCase>({
    type: 'Lauréat.Abandon.UseCase.AccorderAbandon',
    data: {
      identifiantProjetValue: identifiantProjet,
      réponseSignéeValue: convertFixtureFileToReadableStream(réponseSignée),
      dateAccordValue: accordéLe,
      identifiantUtilisateurValue: accordéePar,
      rôleUtilisateurValue: rôle,
      ppaAnnuléValue: PPAAnnulé,
      ppaSignaléValue: PPASignalé,
      accorderMainlevéeGarantiesFinancièresValue: accorderMainlevéeGarantiesFinancières,
    },
  });
};

export const rejeterAbandon: StepHelper<
  RejeterAbandonFixture,
  { rôle?: 'dgec' | 'dreal' }
> = async (world, { rôle, ...props }) => {
  if (!rôle) {
    rôle = 'dgec';
  }
  const identifiantProjet = world.lauréatWorld.identifiantProjet.formatter();
  const { rejetéeLe, rejetéePar, réponseSignée } =
    world.lauréatWorld.abandonWorld.rejeterAbandonFixture.créer({
      rejetéePar: world.utilisateurWorld.récupérerEmailSelonRôle(rôle),
      ...props,
    });

  await mediator.send<Lauréat.Abandon.RejeterAbandonUseCase>({
    type: 'Lauréat.Abandon.UseCase.RejeterAbandon',
    data: {
      identifiantProjetValue: identifiantProjet,
      réponseSignéeValue: convertFixtureFileToReadableStream(réponseSignée),
      dateRejetValue: rejetéeLe,
      identifiantUtilisateurValue: rejetéePar,
      rôleUtilisateurValue: rôle,
    },
  });
};

export const demanderConfirmationAbandon: StepHelper<
  DemanderConfirmationAbandonFixture,
  { rôle: 'dgec' | 'dreal' }
> = async (world, { rôle, ...props }) => {
  const identifiantProjet = world.lauréatWorld.identifiantProjet.formatter();
  const { confirmationDemandéeLe, confirmationDemandéePar, réponseSignée } =
    world.lauréatWorld.abandonWorld.demanderConfirmationAbandonFixture.créer({
      confirmationDemandéePar: world.utilisateurWorld.récupérerEmailSelonRôle(rôle),
      ...props,
    });

  await mediator.send<Lauréat.Abandon.DemanderConfirmationAbandonUseCase>({
    type: 'Lauréat.Abandon.UseCase.DemanderConfirmationAbandon',
    data: {
      identifiantProjetValue: identifiantProjet,
      réponseSignéeValue: convertFixtureFileToReadableStream(réponseSignée),
      dateDemandeDeConfirmationValue: confirmationDemandéeLe,
      identifiantUtilisateurValue: confirmationDemandéePar,
      rôleUtilisateurValue: rôle,
    },
  });
};

export const confirmerAbandon: StepHelper<ConfirmerAbandonFixture> = async (world, props) => {
  const identifiantProjet = world.lauréatWorld.identifiantProjet.formatter();
  const { confirméeLe, confirméePar } =
    world.lauréatWorld.abandonWorld.confirmerAbandonFixture.créer(props);

  await mediator.send<Lauréat.Abandon.ConfirmerAbandonUseCase>({
    type: 'Lauréat.Abandon.UseCase.ConfirmerAbandon',
    data: {
      identifiantProjetValue: identifiantProjet,
      dateConfirmationValue: confirméeLe,
      identifiantUtilisateurValue: confirméePar,
    },
  });
};

export const passerDemandeAbandonEnInstruction: StepHelper<
  AccorderAbandonFixture,
  { rôle: 'dgec' | 'dreal' }
> = async (world, { rôle, ...props }) => {
  const identifiantProjet = world.lauréatWorld.identifiantProjet.formatter();
  const { passéEnInstructionLe, passéEnInstructionPar } =
    world.lauréatWorld.abandonWorld.passerEnInstructionAbandonFixture.créer({
      passéEnInstructionPar: world.utilisateurWorld.récupérerEmailSelonRôle(rôle),
      ...props,
    });

  await mediator.send<Lauréat.Abandon.PasserEnInstructionAbandonUseCase>({
    type: 'Lauréat.Abandon.UseCase.PasserAbandonEnInstruction',
    data: {
      identifiantProjetValue: identifiantProjet,
      dateInstructionValue: passéEnInstructionLe,
      identifiantUtilisateurValue: passéEnInstructionPar,
      rôleUtilisateurValue: rôle,
    },
  });
};

export const annulerDemandeAbandon: StepHelper<AnnulerAbandonFixture> = async (world, props) => {
  const identifiantProjet = world.lauréatWorld.identifiantProjet.formatter();
  const { annuléeLe, annuléePar } = world.lauréatWorld.abandonWorld.annulerAbandonFixture.créer({
    annuléePar:
      world.lauréatWorld.abandonWorld.demanderAbandonFixture.demandéPar ??
      world.utilisateurWorld.porteurFixture.email,
    ...props,
  });

  await mediator.send<Lauréat.Abandon.AnnulerAbandonUseCase>({
    type: 'Lauréat.Abandon.UseCase.AnnulerAbandon',
    data: {
      identifiantProjetValue: identifiantProjet,
      dateAnnulationValue: annuléeLe,
      identifiantUtilisateurValue: annuléePar,
    },
  });
};

export const demanderPreuveRecandidature: StepHelper<
  DemanderPreuveRecandidatureAbandonFixture
> = async (world, props) => {
  const { accordéLe } = world.lauréatWorld.abandonWorld.accorderAbandonFixture;

  const { demandéeLe, identifiantProjet } =
    world.lauréatWorld.abandonWorld.demanderPreuveCandidatureAbandonFixture.créer({
      demandéeLe: accordéLe,
      ...props,
    });

  await mediator.send<Lauréat.Abandon.DemanderPreuveRecandidatureAbandonUseCase>({
    type: 'Lauréat.Abandon.UseCase.DemanderPreuveRecandidatureAbandon',
    data: {
      identifiantProjetValue: identifiantProjet,
      dateDemandeValue: demandéeLe,
    },
  });
};

export const transmettrePreuveRecandidature: StepHelper<
  TransmettrePreuveRecandidatureAbandonFixture
> = async (world, props) => {
  const { transmiseLe, preuveRecandidature, transmisePar } =
    world.lauréatWorld.abandonWorld.transmettrePreuveRecandidatureAbandonFixture.créer({
      transmisePar: world.lauréatWorld.abandonWorld.demanderAbandonFixture.demandéPar,
      ...props,
    });

  await mediator.send<Lauréat.Abandon.TransmettrePreuveRecandidatureAbandonUseCase>({
    type: 'Lauréat.Abandon.UseCase.TransmettrePreuveRecandidatureAbandon',
    data: {
      identifiantProjetValue:
        world.lauréatWorld.abandonWorld.demanderAbandonFixture.identifiantProjet,
      dateTransmissionPreuveRecandidatureValue: transmiseLe,
      preuveRecandidatureValue: preuveRecandidature,
      identifiantUtilisateurValue: transmisePar,
    },
  });
};

export const archiverDemandeAbandon: StepHelper<
  ArchiverDemandeFixture,
  { rôle: 'dgec' | 'dreal' }
> = async (world, props) => {
  const { archivéLe, archivéPar } = world.lauréatWorld.abandonWorld.archiverDemandeFixture.créer({
    archivéPar: world.utilisateurWorld.récupérerEmailSelonRôle(props.rôle),
    ...props,
  });
  await mediator.send<Lauréat.Abandon.ArchiverAbandonUseCase>({
    type: 'Lauréat.Abandon.UseCase.ArchiverAbandon',
    data: {
      identifiantProjetValue: world.lauréatWorld.identifiantProjet.formatter(),
      dateArchivageValue: archivéLe,
      identifiantUtilisateurValue: archivéPar,
      rôleUtilisateurValue: props.rôle,
    },
  });
};
