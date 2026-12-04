import { type DataTable, When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import type { Lauréat } from '@potentiel-domain/projet';

import { convertFixtureFileToReadableStream } from '#helpers';
import { mapBoolean, mapToExemple } from '../../../../../helpers/mapToExemple.js';
import type { PotentielWorld } from '../../../../../potentiel.world.js';
import type { AccorderChangementPuissance } from '../fixture/accorderChangementPuissance.fixture.js';
import type { RejeterChangementPuissance } from '../fixture/rejeterChangementPuissance.fixture.js';

Quand(
  'le porteur demande le changement de puissance pour le projet lauréat avec :',
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();
    const { ratioPuissance, puissanceDeSite } =
      this.lauréatWorld.puissanceWorld.mapExempleToFixtureValues(exemple);

    try {
      await demanderChangementPuissance.call(this, {
        ratioPuissanceValue: ratioPuissance,
        puissanceDeSiteValue: puissanceDeSite,
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'le porteur enregistre un changement de puissance pour le projet lauréat avec :',
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();
    const { ratioPuissance, puissanceDeSite } =
      this.lauréatWorld.puissanceWorld.mapExempleToFixtureValues(exemple);

    try {
      await enregistrerChangementPuissance.call(this, {
        ratioPuissanceValue: ratioPuissance,
        puissanceDeSiteValue: puissanceDeSite,
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'le porteur annule la demande de changement de puissance pour le projet lauréat',
  async function (this: PotentielWorld) {
    try {
      await annulerChangementPuissance.call(this);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'la DREAL accorde le changement de puissance pour le projet lauréat',
  async function (this: PotentielWorld) {
    try {
      await accorderChangementPuissance.call(this);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'la DREAL accorde le changement de puissance pour le projet lauréat avec :',
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();

    try {
      await accorderChangementPuissance.call(
        this,
        mapToExemple<Partial<AccorderChangementPuissance>>(exemple, {
          estUneDécisionDEtat: ["décision de l'État", mapBoolean],
        }),
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'la DREAL rejette le changement de puissance pour le projet lauréat',
  async function (this: PotentielWorld) {
    try {
      await rejeterChangementPuissance.call(this);
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'la DREAL rejette le changement de puissance pour le projet lauréat avec :',
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();
    try {
      await rejeterChangementPuissance.call(
        this,
        mapToExemple<Partial<AccorderChangementPuissance>>(exemple, {
          estUneDécisionDEtat: ["décision de l'État", mapBoolean],
        }),
      );
    } catch (error) {
      this.error = error as Error;
    }
  },
);
export async function demanderChangementPuissance(
  this: PotentielWorld,
  {
    ratioPuissanceValue,
    ratioPuissanceValueDeSite,
    puissanceDeSiteValue,
  }: {
    ratioPuissanceValue: number;
    puissanceDeSiteValue?: number;
    ratioPuissanceValueDeSite?: number;
  },
) {
  const { identifiantProjet } = this.lauréatWorld;

  const puissanceDeSiteActuelle =
    this.candidatureWorld.importerCandidature.dépôtValue.puissanceDeSite;

  console.log('WHEN / puissanceDeSiteActuelle', puissanceDeSiteActuelle);

  const nouvellePuissanceDeSite =
    puissanceDeSiteValue !== undefined
      ? puissanceDeSiteValue
      : puissanceDeSiteActuelle && ratioPuissanceValueDeSite !== undefined
        ? puissanceDeSiteActuelle * ratioPuissanceValueDeSite
        : undefined;

  console.log('WHEN / nouvellePuissanceDeSite', nouvellePuissanceDeSite);

  const { pièceJustificative, demandéLe, demandéPar, raison, ratioPuissance, puissanceDeSite } =
    this.lauréatWorld.puissanceWorld.changementPuissanceWorld.demanderChangementPuissanceFixture.créer(
      {
        demandéPar: this.utilisateurWorld.porteurFixture.email,
        ratioPuissance: ratioPuissanceValue,
        ...(nouvellePuissanceDeSite !== undefined && {
          puissanceDeSite: nouvellePuissanceDeSite,
        }),
      },
    );

  await mediator.send<Lauréat.Puissance.DemanderChangementUseCase>({
    type: 'Lauréat.Puissance.UseCase.DemanderChangement',
    data: {
      raisonValue: raison,
      puissanceValue:
        ratioPuissance * this.candidatureWorld.importerCandidature.dépôtValue.puissance,
      puissanceDeSiteValue: puissanceDeSite,
      dateDemandeValue: demandéLe,
      identifiantUtilisateurValue: demandéPar,
      identifiantProjetValue: identifiantProjet.formatter(),
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
    },
  });
}

export async function enregistrerChangementPuissance(
  this: PotentielWorld,
  {
    puissanceDeSiteValue,
    ratioPuissanceDeSiteValue,
    ratioPuissanceValue,
  }: {
    ratioPuissanceValue?: number;
    ratioPuissanceDeSiteValue?: number;
    puissanceDeSiteValue?: number;
  },
) {
  const { identifiantProjet } = this.lauréatWorld;

  const puissanceDeSiteActuelle =
    this.candidatureWorld.importerCandidature.dépôtValue.puissanceDeSite;

  const nouvellePuissanceDeSite =
    puissanceDeSiteValue !== undefined
      ? puissanceDeSiteValue
      : puissanceDeSiteActuelle && ratioPuissanceDeSiteValue !== undefined
        ? puissanceDeSiteActuelle * ratioPuissanceDeSiteValue
        : undefined;

  const { pièceJustificative, demandéLe, demandéPar, raison, ratioPuissance, puissanceDeSite } =
    this.lauréatWorld.puissanceWorld.changementPuissanceWorld.enregistrerChangementPuissanceFixture.créer(
      {
        demandéPar: this.utilisateurWorld.porteurFixture.email,
        ...(ratioPuissanceValue !== undefined && { ratioPuissance: ratioPuissanceValue }),
        ...(nouvellePuissanceDeSite !== undefined && {
          puissanceDeSite: nouvellePuissanceDeSite,
        }),
      },
    );

  await mediator.send<Lauréat.Puissance.EnregistrerChangementPuissanceUseCase>({
    type: 'Lauréat.Puissance.UseCase.EnregistrerChangement',
    data: {
      raisonValue: raison,
      puissanceValue:
        ratioPuissance * this.candidatureWorld.importerCandidature.dépôtValue.puissance,
      puissanceDeSiteValue: puissanceDeSite,
      dateChangementValue: demandéLe,
      identifiantUtilisateurValue: demandéPar,
      identifiantProjetValue: identifiantProjet.formatter(),
      pièceJustificativeValue: convertFixtureFileToReadableStream(pièceJustificative),
    },
  });
}

export async function annulerChangementPuissance(this: PotentielWorld) {
  const identifiantProjet = this.lauréatWorld.identifiantProjet.formatter();

  const { annuléeLe, annuléePar } =
    this.lauréatWorld.puissanceWorld.changementPuissanceWorld.annulerChangementPuissanceFixture.créer(
      {
        annuléePar: this.utilisateurWorld.porteurFixture.email,
      },
    );

  await mediator.send<Lauréat.Puissance.PuissanceUseCase>({
    type: 'Lauréat.Puissance.UseCase.AnnulerDemandeChangement',
    data: {
      dateAnnulationValue: annuléeLe,
      identifiantUtilisateurValue: annuléePar,
      identifiantProjetValue: identifiantProjet,
    },
  });
}

export async function accorderChangementPuissance(
  this: PotentielWorld,
  props?: Partial<AccorderChangementPuissance>,
) {
  const identifiantProjet = this.lauréatWorld.identifiantProjet.formatter();

  const { accordéeLe, accordéePar, réponseSignée, estUneDécisionDEtat } =
    this.lauréatWorld.puissanceWorld.changementPuissanceWorld.accorderChangementPuissanceFixture.créer(
      {
        accordéePar: this.utilisateurWorld.drealFixture.email,
        ...props,
      },
    );

  await mediator.send<Lauréat.Puissance.PuissanceUseCase>({
    type: 'Lauréat.Puissance.UseCase.AccorderDemandeChangement',
    data: {
      identifiantProjetValue: identifiantProjet,
      accordéLeValue: accordéeLe,
      accordéParValue: accordéePar,
      réponseSignéeValue: convertFixtureFileToReadableStream(réponseSignée),
      estUneDécisionDEtatValue: estUneDécisionDEtat,
    },
  });
}

export async function rejeterChangementPuissance(
  this: PotentielWorld,
  props?: Partial<RejeterChangementPuissance>,
) {
  const identifiantProjet = this.lauréatWorld.identifiantProjet.formatter();

  const { rejetéeLe, rejetéePar, réponseSignée, estUneDécisionDEtat } =
    this.lauréatWorld.puissanceWorld.changementPuissanceWorld.rejeterChangementPuissanceFixture.créer(
      {
        ...props,
        rejetéePar: this.utilisateurWorld.drealFixture.email,
      },
    );

  await mediator.send<Lauréat.Puissance.PuissanceUseCase>({
    type: 'Lauréat.Puissance.UseCase.RejeterDemandeChangement',
    data: {
      identifiantProjetValue: identifiantProjet,
      rejetéLeValue: rejetéeLe,
      rejetéParValue: rejetéePar,
      réponseSignéeValue: convertFixtureFileToReadableStream(réponseSignée),
      estUneDécisionDEtatValue: estUneDécisionDEtat,
    },
  });
}
