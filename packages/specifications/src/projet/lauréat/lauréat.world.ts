import { AppelOffre } from '@potentiel-domain/appel-offre';
import { appelsOffreData } from '@potentiel-domain/inmemory-referential';
import {
  CahierDesCharges,
  Candidature,
  DocumentProjet,
  IdentifiantProjet,
  Lauréat,
} from '@potentiel-domain/projet';

import { type FieldToExempleMapper, mapDateTime, mapToExemple } from '#helpers';
import type { PotentielWorld } from '../../potentiel.world.js';
import { AbandonWorld } from './abandon/abandon.world.js';
import { AchèvementWorld } from './achèvement/achèvement.world.js';
import { ActionnaireWorld } from './actionnaire/actionnaire.world.js';
import { DélaiWorld } from './délai/délai.world.js';
import { ChoisirCahierDesChargesFixture } from './fixtures/choisirCahierDesCharges.fixture.js';
import { ModifierSiteDeProductionFixture } from './fixtures/modifierSiteDeProduction.fixture.js';
import {
  type NotifierLauréat,
  NotifierLauréatFixture,
  type NotifierLauréatProps,
} from './fixtures/notifierLauréat.fixture.js';
import { FournisseurWorld } from './fournisseur/fournisseur.world.js';
import { GarantiesFinancièresWorld } from './garantiesFinancières/garantiesFinancières.world.js';
import { InstallationWorld } from './installation/installation.world.js';
import { NatureDeLExploitationWorld } from './nature-de-l-exploitation/natureDeLExploitation.world.js';
import {
  type EnregistrerChangementNomProjet,
  EnregistrerChangementNomProjetFixture,
} from './nom-projet/fixture/enregistrerChangementNomProjet.fixture.js';
import { ModifierNomProjetFixture } from './nom-projet/fixture/modifierNomProjet.fixture.js';
import { ProducteurWorld } from './producteur/producteur.world.js';
import { PuissanceWorld } from './puissance/puissance.world.js';
import { RaccordementWorld } from './raccordement/raccordement.world.js';
import { ReprésentantLégalWorld } from './représentant-légal/représentantLégal.world.js';

export class LauréatWorld {
  #lauréatFixtures: Map<string, IdentifiantProjet.ValueType> = new Map();

  #notifierLauréatFixture: NotifierLauréatFixture;
  get notifierLauréatFixture() {
    return this.#notifierLauréatFixture;
  }

  #modifierSiteDeProductionFixture: ModifierSiteDeProductionFixture;
  get modifierSiteDeProductionFixture() {
    return this.#modifierSiteDeProductionFixture;
  }
  #modifierNomProjetFixture: ModifierNomProjetFixture;
  get modifierNomProjetFixture() {
    return this.#modifierNomProjetFixture;
  }
  #enregistrerChangementNomProjetFixture: EnregistrerChangementNomProjetFixture;
  get enregistrerChangementNomProjetFixture() {
    return this.#enregistrerChangementNomProjetFixture;
  }

  #choisirCahierDesChargesFixture: ChoisirCahierDesChargesFixture;
  get choisirCahierDesChargesFixture() {
    return this.#choisirCahierDesChargesFixture;
  }

  get candidatureWorld() {
    return this.potentielWorld.candidatureWorld;
  }

  #identifiantProjet: IdentifiantProjet.ValueType;

  get identifiantProjet() {
    return this.#identifiantProjet;
  }

  #abandonWorld!: AbandonWorld;

  get abandonWorld() {
    return this.#abandonWorld;
  }

  #raccordementWorld!: RaccordementWorld;

  get raccordementWorld() {
    return this.#raccordementWorld;
  }

  #représentantLégalWorld!: ReprésentantLégalWorld;

  get représentantLégalWorld() {
    return this.#représentantLégalWorld;
  }

  #actionnaireWorld!: ActionnaireWorld;

  get actionnaireWorld() {
    return this.#actionnaireWorld;
  }

  #puissanceWorld!: PuissanceWorld;

  get puissanceWorld() {
    return this.#puissanceWorld;
  }

  #producteurWorld!: ProducteurWorld;

  get producteurWorld() {
    return this.#producteurWorld;
  }

  #installationWorld!: InstallationWorld;

  get installationWorld() {
    return this.#installationWorld;
  }

  #achèvementWorld!: AchèvementWorld;

  get achèvementWorld() {
    return this.#achèvementWorld;
  }

  #fournisseurWorld!: FournisseurWorld;

  get fournisseurWorld() {
    return this.#fournisseurWorld;
  }

  #délaiWorld!: DélaiWorld;

  get délaiWorld() {
    return this.#délaiWorld;
  }
  #garantiesFinancièresWorld!: GarantiesFinancièresWorld;

  get garantiesFinancièresWorld() {
    return this.#garantiesFinancièresWorld;
  }

  #natureDeLExploitationWorld!: NatureDeLExploitationWorld;

  get natureDeLExploitationWorld() {
    return this.#natureDeLExploitationWorld;
  }

  get cahierDesCharges() {
    const appelOffre = appelsOffreData.find((ao) => ao.id === this.identifiantProjet.appelOffre)!;
    const période = appelOffre.periodes.find((p) => p.id === this.identifiantProjet.période)!;
    const cahierDesChargesModificatif = this.choisirCahierDesChargesFixture.aÉtéCréé
      ? période.cahiersDesChargesModifiésDisponibles.find((cdc) =>
          AppelOffre.RéférenceCahierDesCharges.bind(cdc).estÉgaleÀ(
            AppelOffre.RéférenceCahierDesCharges.convertirEnValueType(
              this.choisirCahierDesChargesFixture.cahierDesCharges,
            ),
          ),
        )
      : undefined;
    const famille = this.identifiantProjet.famille
      ? période.familles.find((f) => f.id === this.identifiantProjet.famille)
      : undefined;
    return CahierDesCharges.bind({
      appelOffre,
      période,
      cahierDesChargesModificatif,
      famille,
      technologie: Candidature.TypeTechnologie.déterminer({
        appelOffre,
        projet: {
          technologie: this.candidatureWorld.importerCandidature.dépôtValue.technologie,
        },
      }).type,
    });
  }

  constructor(public readonly potentielWorld: PotentielWorld) {
    this.#abandonWorld = new AbandonWorld();
    this.#raccordementWorld = new RaccordementWorld(this);
    this.#représentantLégalWorld = new ReprésentantLégalWorld(this);
    this.#actionnaireWorld = new ActionnaireWorld();
    this.#puissanceWorld = new PuissanceWorld();
    this.#producteurWorld = new ProducteurWorld();
    this.#installationWorld = new InstallationWorld(this);
    this.#achèvementWorld = new AchèvementWorld(this);
    this.#fournisseurWorld = new FournisseurWorld();
    this.#délaiWorld = new DélaiWorld(this);
    this.#garantiesFinancièresWorld = new GarantiesFinancièresWorld(this);
    this.#natureDeLExploitationWorld = new NatureDeLExploitationWorld(this);

    this.#notifierLauréatFixture = new NotifierLauréatFixture();
    this.#modifierSiteDeProductionFixture = new ModifierSiteDeProductionFixture();
    this.#modifierNomProjetFixture = new ModifierNomProjetFixture();
    this.#enregistrerChangementNomProjetFixture = new EnregistrerChangementNomProjetFixture();
    this.#choisirCahierDesChargesFixture = new ChoisirCahierDesChargesFixture();

    this.#identifiantProjet = IdentifiantProjet.convertirEnValueType(`PPE2 - Eolien#1##23`);
  }

  mapToExpected() {
    const {
      dépôt: {
        emailContact,
        nomCandidat,
        prixReference,
        coefficientKChoisi,
        autorisation,
        actionnariat,
      },
      technologie,
      unitéPuissance,
      volumeRéservé,
    } = this.potentielWorld.candidatureWorld.mapToExpected();

    const coefficientKRègles = this.cahierDesCharges.getChampsSupplémentaires()?.coefficientKChoisi;

    const expected: Lauréat.ConsulterLauréatReadModel = {
      identifiantProjet: this.identifiantProjet,
      ...this.notifierLauréatFixture.mapToExpected(),
      ...this.modifierSiteDeProductionFixture.mapToExpected(),
      ...this.modifierNomProjetFixture.mapToExpected(),
      ...this.enregistrerChangementNomProjetFixture.mapToExpected(),
      ...this.potentielWorld.éliminéWorld.recoursWorld.accorderRecoursFixture.mapToExpectedLauréat(),
      actionnariat,
      emailContact,
      nomCandidat,
      technologie,
      prixReference,
      coefficientKChoisi:
        coefficientKRègles?.type === 'défaut' ? coefficientKRègles.valeur : coefficientKChoisi,
      unitéPuissance,
      statut: this.abandonWorld.accorderAbandonFixture.aÉtéCréé
        ? Lauréat.StatutLauréat.abandonné
        : this.#achèvementWorld.transmettreAttestationConformitéFixture.aÉtéCréé
          ? Lauréat.StatutLauréat.achevé
          : Lauréat.StatutLauréat.actif,
      autorisation,
      volumeRéservé,
      attestationDésignation: this.potentielWorld.éliminéWorld.recoursWorld.accorderRecoursFixture
        .aÉtéCréé
        ? undefined
        : DocumentProjet.bind({
            identifiantProjet: this.identifiantProjet.formatter(),
            typeDocument: 'attestation',
            dateCréation: this.notifierLauréatFixture.notifiéLe,
            format: 'application/pdf',
          }),
    };
    return expected;
  }

  /**
   * Recherche un projet lauréat dans les fixtures par son nom,
   * uniquement pour les tests qui nécessitent de manipuler plusieurs projets lauréats
   */
  rechercherLauréatFixture(nom: string): { identifiantProjet: IdentifiantProjet.ValueType } {
    const identifiantProjet = this.#lauréatFixtures.get(nom);

    if (!identifiantProjet) {
      throw new Error(`Aucun projet lauréat correspondant à ${nom} dans les jeux de données`);
    }

    return { identifiantProjet };
  }

  notifier(props: NotifierLauréatProps): Readonly<NotifierLauréat> {
    const fixture = this.notifierLauréatFixture.créer(props);
    this.#identifiantProjet = IdentifiantProjet.convertirEnValueType(fixture.identifiantProjet);
    this.#lauréatFixtures.set(fixture.nomProjet, this.identifiantProjet);
    return fixture;
  }

  mapExempleToFixtureValues(exemple: Record<string, string>) {
    const lauréatMap: FieldToExempleMapper<EnregistrerChangementNomProjet> = {
      enregistréLe: [`date`, mapDateTime],
    };

    return mapToExemple(exemple, lauréatMap);
  }
}
