import { Email, ExpressionRegulière } from '@potentiel-domain/common';
import { GestionnaireRéseau } from '@potentiel-domain/reseau';

import {
  type AjouterGestionnaireRéseau,
  AjouterGestionnaireRéseauFixture,
} from './fixture/ajouterGestionnaireRéseau.fixture.js';
import {
  type ModifierGestionnaireRéseau,
  ModifierGestionnaireRéseauFixture,
} from './fixture/modifierGestionnaireRéseau.fixture.js';

type GestionnaireRéseauItem = {
  codeEIC: string;
  raisonSociale: string;
  aideSaisieRéférenceDossierRaccordement: {
    format?: string;
    légende?: string;
    expressionReguliere?: string;
  };
  contactEmail?: string;
};

type OREItem = {
  commune: string;
  codePostal: string;
  raisonSociale: string;
  codeEIC: string;
};

import { type FieldToExempleMapper, mapToExemple } from '#helpers';

export class GestionnaireRéseauWorld {
  #ajouterGestionnaireRéseauFixture: AjouterGestionnaireRéseauFixture;
  get ajouterGestionnaireRéseauFixture() {
    return this.#ajouterGestionnaireRéseauFixture;
  }

  #modifierGestionnaireRéseauFixture: ModifierGestionnaireRéseauFixture;
  get modifierGestionnaireRéseauFixture() {
    return this.#modifierGestionnaireRéseauFixture;
  }

  #gestionnairesRéseauFixtures: Map<string, GestionnaireRéseauItem> = new Map();
  get gestionnairesRéseauFixtures() {
    return this.#gestionnairesRéseauFixtures;
  }

  #résultatsValidation: Map<string, boolean> = new Map();
  get résultatsValidation() {
    return this.#résultatsValidation;
  }

  #référentielOREFixtures: OREItem[] = [];
  get référentielOREFixtures() {
    return this.#référentielOREFixtures;
  }

  constructor() {
    this.#ajouterGestionnaireRéseauFixture = new AjouterGestionnaireRéseauFixture(this);
    this.#modifierGestionnaireRéseauFixture = new ModifierGestionnaireRéseauFixture();
  }

  mapToExpected() {
    const gestionnaireRéseauBaseFixture = this.modifierGestionnaireRéseauFixture.aÉtéCréé
      ? this.modifierGestionnaireRéseauFixture
      : this.ajouterGestionnaireRéseauFixture;

    const expected: GestionnaireRéseau.ConsulterGestionnaireRéseauReadModel = {
      aideSaisieRéférenceDossierRaccordement: {
        format: gestionnaireRéseauBaseFixture.format,
        légende: gestionnaireRéseauBaseFixture.légende,
        expressionReguliere: ExpressionRegulière.convertirEnValueType(
          gestionnaireRéseauBaseFixture.expressionReguliere,
        ),
      },
      identifiantGestionnaireRéseau:
        GestionnaireRéseau.IdentifiantGestionnaireRéseau.convertirEnValueType(
          gestionnaireRéseauBaseFixture.codeEIC,
        ),
      raisonSociale: gestionnaireRéseauBaseFixture.raisonSociale,
      contactEmail: Email.convertirEnValueType(gestionnaireRéseauBaseFixture.contactEmail),
    };

    return expected;
  }

  getGestionnaire(codeEIC: string): GestionnaireRéseauItem {
    const gestionnaireRéseau = [...this.#gestionnairesRéseauFixtures.values()].find(
      (x) => x.codeEIC === codeEIC,
    );

    if (!gestionnaireRéseau) {
      throw new Error(
        `Aucun gestionnaire réseau correspondant à ${codeEIC} dans les jeux de données`,
      );
    }

    return gestionnaireRéseau;
  }

  rechercherGestionnaireRéseauFixture(raisonSociale: string): GestionnaireRéseauItem {
    const gestionnaireRéseau = this.#gestionnairesRéseauFixtures.get(raisonSociale);

    if (!gestionnaireRéseau) {
      throw new Error(
        `Aucun gestionnaire réseau correspondant à ${raisonSociale} dans les jeux de données`,
      );
    }

    return JSON.parse(JSON.stringify(gestionnaireRéseau));
  }

  rechercherOREParVille({ codePostal, commune }: { codePostal: string; commune: string }) {
    const item = this.#référentielOREFixtures.find(
      (ore) => ore.codePostal === codePostal && ore.commune === commune,
    );
    if (item) {
      return {
        codeEIC: item.codeEIC,
        raisonSociale: item.raisonSociale,
      };
    }
    return;
  }

  mapExempleToFixtureValues(exemple: Record<string, string>) {
    const gestionnaireRéseauMap: FieldToExempleMapper<
      AjouterGestionnaireRéseau & ModifierGestionnaireRéseau
    > = {
      codeEIC: ['Code EIC'],
      raisonSociale: ['Raison sociale'],
      expressionReguliere: ['Expression régulière'],
    };

    return mapToExemple(exemple, gestionnaireRéseauMap);
  }
}
