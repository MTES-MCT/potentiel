import { When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';
import { match } from 'ts-pattern';

import { DateTime } from '@potentiel-domain/common';
import type { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';

import { convertFixtureFileToReadableStream } from '#helpers';
import type { PotentielWorld } from '../../../../potentiel.world.js';
import type { EnregistrerChangementActionnaireFixture } from '../fixtures/enregistrerChangementActionnaire.fixture.js';

Quand(
  /(la DGEC|la DREAL) modifie l'actionnaire pour le projet (lauréat|éliminé)/,
  async function (
    this: PotentielWorld,
    rôle: 'la DGEC' | 'la DREAL',
    statutProjet: 'lauréat' | 'éliminé',
  ) {
    try {
      const { email } = match(rôle)
        .with('la DGEC', () => this.utilisateurWorld.dgecFixture)
        .with('la DREAL', () => this.utilisateurWorld.drealFixture)
        .exhaustive();
      await modifierActionnaire.call(
        this,
        statutProjet === 'lauréat'
          ? this.lauréatWorld.identifiantProjet
          : this.éliminéWorld.identifiantProjet,
        { modifiéPar: email },
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  /la DREAL modifie l'actionnaire avec la même valeur sans transmettre de document/,
  async function (this: PotentielWorld) {
    try {
      await modifierActionnaire.call(this, this.lauréatWorld.identifiantProjet, {
        modifiéPar: this.utilisateurWorld.drealFixture.email,
        actionnaire: this.candidatureWorld.importerCandidature.dépôtValue.sociétéMère,
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "le porteur enregistre un changement d'actionnaire pour le projet {lauréat-éliminé}",
  async function (this: PotentielWorld, statutProjet: 'lauréat' | 'éliminé') {
    try {
      await enregistrerChangementActionnaire.call(this, {}, statutProjet);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  `le porteur enregistre un changement d'actionnaire le {string}`,
  async function (this: PotentielWorld, date: string) {
    try {
      await enregistrerChangementActionnaire.call(
        this,
        {
          demandéPar: this.utilisateurWorld.porteurFixture.email,
          demandéLe: DateTime.convertirEnValueType(new Date(date)).formatter(),
        },
        'lauréat',
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "le porteur enregistre un changement d'actionnaire avec la même valeur pour le projet lauréat",
  async function (this: PotentielWorld) {
    try {
      await enregistrerChangementActionnaire.call(
        this,
        {
          demandéPar: this.utilisateurWorld.porteurFixture.email,
          actionnaire: this.candidatureWorld.importerCandidature.values.sociétéMèreValue,
        },
        'lauréat',
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "le porteur demande le changement de l'actionnaire pour le projet {lauréat-éliminé}",
  async function (this: PotentielWorld, statutProjet: 'lauréat' | 'éliminé') {
    try {
      await demanderChangementActionnaire.call(
        this,
        statutProjet,
        this.utilisateurWorld.porteurFixture.email,
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "le porteur demande le changement de l'actionnaire avec la même valeur pour le projet lauréat",
  async function (this: PotentielWorld) {
    try {
      await demanderChangementActionnaire.call(
        this,
        'lauréat',
        this.utilisateurWorld.porteurFixture.email,
        this.candidatureWorld.importerCandidature.values.sociétéMèreValue,
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "le porteur annule la demande de changement de l'actionnaire pour le projet lauréat",
  async function (this: PotentielWorld) {
    try {
      await annulerChangementActionnaire.call(this);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "la DREAL accorde le changement d'actionnaire pour le projet lauréat",
  async function (this: PotentielWorld) {
    try {
      await accorderChangementActionnaire.call(this, this.utilisateurWorld.drealFixture.email);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  "la DREAL rejette le changement d'actionnaire pour le projet lauréat",
  async function (this: PotentielWorld) {
    try {
      await rejeterChangementActionnaire.call(this, this.utilisateurWorld.drealFixture.email);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

export async function demanderChangementActionnaire(
  this: PotentielWorld,
  statutProjet: 'lauréat' | 'éliminé',
  utilisateur?: string,
  actionnaireValue?: string,
) {
  const identifiantProjet =
    statutProjet === 'lauréat'
      ? this.lauréatWorld.identifiantProjet.formatter()
      : this.éliminéWorld.identifiantProjet.formatter();

  const { pièceJustificative, demandéLe, demandéPar, raison, actionnaire } =
    this.lauréatWorld.actionnaireWorld.demanderChangementActionnaireFixture.créer({
      demandéPar: utilisateur,
      ...(actionnaireValue && { actionnaire: actionnaireValue }),
    });

  await mediator.send<Lauréat.Actionnaire.ActionnaireUseCase>({
    type: 'Lauréat.Actionnaire.UseCase.DemanderChangement',
    data: {
      raisonValue: raison,
      actionnaireValue: actionnaireValue ?? actionnaire,
      dateDemandeValue: demandéLe,
      identifiantUtilisateurValue: demandéPar,
      identifiantProjetValue: identifiantProjet,
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
    },
  });
}

export async function annulerChangementActionnaire(this: PotentielWorld) {
  const identifiantProjet = this.lauréatWorld.identifiantProjet.formatter();

  const { annuléeLe, annuléePar } =
    this.lauréatWorld.actionnaireWorld.annulerChangementActionnaireFixture.créer({
      annuléePar: this.utilisateurWorld.porteurFixture.email,
    });

  await mediator.send<Lauréat.Actionnaire.ActionnaireUseCase>({
    type: 'Lauréat.Actionnaire.UseCase.AnnulerDemandeChangement',
    data: {
      dateAnnulationValue: annuléeLe,
      identifiantUtilisateurValue: annuléePar,
      identifiantProjetValue: identifiantProjet,
    },
  });
}

export async function accorderChangementActionnaire(this: PotentielWorld, utilisateur?: string) {
  const identifiantProjet = this.lauréatWorld.identifiantProjet.formatter();
  const { réponseSignée, accordéeLe, accordéePar } =
    this.lauréatWorld.actionnaireWorld.accorderChangementActionnaireFixture.créer({
      accordéePar: utilisateur,
    });

  await mediator.send<Lauréat.Actionnaire.AccorderChangementActionnaireUseCase>({
    type: 'Lauréat.Actionnaire.UseCase.AccorderDemandeChangement',
    data: {
      accordéLeValue: accordéeLe,
      accordéParValue: accordéePar,
      identifiantProjetValue: identifiantProjet,
      réponseSignéeValue: convertFixtureFileToReadableStream(réponseSignée),
    },
  });
}

export async function rejeterChangementActionnaire(this: PotentielWorld, utilisateur?: string) {
  const identifiantProjet = this.lauréatWorld.identifiantProjet.formatter();

  const { rejetéeLe, rejetéePar, réponseSignée } =
    this.lauréatWorld.actionnaireWorld.rejeterChangementActionnaireFixture.créer({
      rejetéePar: utilisateur,
    });

  await mediator.send<Lauréat.Actionnaire.RejeterChangementActionnaireUseCase>({
    type: 'Lauréat.Actionnaire.UseCase.RejeterDemandeChangement',
    data: {
      rejetéLeValue: rejetéeLe,
      rejetéParValue: rejetéePar,
      réponseSignéeValue: convertFixtureFileToReadableStream(réponseSignée),
      identifiantProjetValue: identifiantProjet,
    },
  });
}

async function modifierActionnaire(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  props: { modifiéPar: string; actionnaire?: string },
) {
  const { actionnaire, dateModification, modifiéPar, raison, pièceJustificative } =
    this.lauréatWorld.actionnaireWorld.modifierActionnaireFixture.créer(props);

  await mediator.send<Lauréat.Actionnaire.ActionnaireUseCase>({
    type: 'Lauréat.Actionnaire.UseCase.ModifierActionnaire',
    data: {
      identifiantProjetValue: identifiantProjet.formatter(),
      identifiantUtilisateurValue: modifiéPar,
      actionnaireValue: actionnaire,
      dateModificationValue: dateModification,
      raisonValue: raison,
      pièceJustificativeValue:
        pièceJustificative && convertFixtureFileToReadableStream(pièceJustificative),
    },
  });
}

async function enregistrerChangementActionnaire(
  this: PotentielWorld,
  partialFixture: Partial<EnregistrerChangementActionnaireFixture>,
  statutProjet?: 'lauréat' | 'éliminé',
) {
  const { identifiantProjet } = statutProjet === 'éliminé' ? this.éliminéWorld : this.lauréatWorld;

  const { pièceJustificative, demandéLe, demandéPar, raison, actionnaire } =
    this.lauréatWorld.actionnaireWorld.enregistrerChangementActionnaireFixture.créer(
      partialFixture,
    );

  await mediator.send<Lauréat.Actionnaire.ActionnaireUseCase>({
    type: 'Lauréat.Actionnaire.UseCase.EnregistrerChangement',
    data: {
      identifiantProjetValue: identifiantProjet.formatter(),
      identifiantUtilisateurValue: demandéPar,
      actionnaireValue: actionnaire,
      dateChangementValue: demandéLe,
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
      raisonValue: raison,
    },
  });
}
