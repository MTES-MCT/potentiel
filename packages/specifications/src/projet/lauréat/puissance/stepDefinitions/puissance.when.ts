import { type DataTable, When as Quand } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import type { Lauréat } from '@potentiel-domain/projet';

import type { PotentielWorld } from '../../../../potentiel.world.js';

Quand(
  `le DGEC validateur modifie la puissance pour le projet {lauréat-éliminé}`,
  async function (this: PotentielWorld, statutProjet: 'lauréat' | 'éliminé') {
    try {
      await modifierPuissance.call(this, {
        modifiéPar: this.utilisateurWorld.validateurFixture.email,
        statutProjet,
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

Quand(
  'le DGEC validateur modifie la puissance pour le projet lauréat avec :',
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();

    try {
      await modifierPuissance.call(this, {
        modifiéPar: this.utilisateurWorld.dgecFixture.email,
        statutProjet: 'lauréat',
        ratioPuissance: exemple['ratio puissance'],
        ratioPuissanceDeSite: exemple['ratio puissance de site'],
        puissanceDeSiteExemple: exemple['puissance de site'],
      });
    } catch (error) {
      this.error = error as Error;
    }
  },
);

type ModifierPuissanceProps = {
  modifiéPar: string;
  statutProjet?: 'lauréat' | 'éliminé';
  ratioPuissance?: string;
  ratioPuissanceDeSite?: string;
  puissanceDeSiteExemple?: string;
};

async function modifierPuissance(
  this: PotentielWorld,
  {
    modifiéPar,
    statutProjet,
    ratioPuissance,
    ratioPuissanceDeSite,
    puissanceDeSiteExemple,
  }: ModifierPuissanceProps,
) {
  const { identifiantProjet } = statutProjet === 'éliminé' ? this.éliminéWorld : this.lauréatWorld;

  const puissanceDeSiteActuelle =
    this.candidatureWorld.importerCandidature.dépôtValue.puissanceDeSite;

  const nouvellePuissanceDeSite =
    Number(puissanceDeSiteExemple) ||
    (puissanceDeSiteActuelle ? puissanceDeSiteActuelle * Number(ratioPuissanceDeSite) : undefined);

  const { puissance, puissanceDeSite, dateModification, raison } =
    this.lauréatWorld.puissanceWorld.modifierPuissanceFixture.créer({
      appelOffres: this.lauréatWorld.identifiantProjet.appelOffre,
      ...(ratioPuissance !== undefined
        ? {
            puissance:
              this.candidatureWorld.importerCandidature.dépôtValue.puissance *
              Number(ratioPuissance),
          }
        : {}),
      puissanceDeSite: nouvellePuissanceDeSite,
    });

  await mediator.send<Lauréat.Puissance.PuissanceUseCase>({
    type: 'Lauréat.Puissance.UseCase.ModifierPuissance',
    data: {
      identifiantProjetValue: identifiantProjet.formatter(),
      identifiantUtilisateurValue: modifiéPar,
      puissanceValue: puissance,
      puissanceDeSiteValue: puissanceDeSite,
      dateModificationValue: dateModification,
      raisonValue: raison,
    },
  });
}
