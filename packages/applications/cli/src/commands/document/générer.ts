import * as fs from 'node:fs';
import * as path from 'node:path';
import { Stream } from 'node:stream';

import type { Faker } from '@faker-js/faker';
import { Command, Flags } from '@oclif/core';
import { match } from 'ts-pattern';

import {
  getInfosAutoritéCompétence,
  ModèleRéponseSignée,
} from '@potentiel-applications/document-builder';
import { appelsOffreData } from '@potentiel-domain/inmemory-referential';
import type { Région } from '@potentiel-domain/utilisateur';

const types = [
  'abandon',
  'recours',
  'mainlevée',
  'mise-en-demeure',
  'actionnaire',
  'puissance',
  'délai-achèvement',
  'délai-essais',
] as const;

export type TypeDocument = ModèleRéponseSignée.GénérerModèleRéponseOptions['type'];

export default class GénérerDocument extends Command {
  #faker!: Faker;

  static override description = 'Générer un document .docx type modèle (réponse / mise en demeure)';

  static override flags = {
    type: Flags.option({ options: [...types] })({
      required: true,
      description: "Le type de document que l'on veut générer",
      char: 't',
    }),
    logo: Flags.string({
      description: 'La région DREAL ciblée',
      char: 'l',
    }),
  };

  protected async init() {
    // Faker est importé dynamiquement car c'est une dev dependency, et n'est pas dispo en env de prod
    const { fakerFR } = await import('@faker-js/faker');
    this.#faker = fakerFR as unknown as Faker;
  }

  public async run(): Promise<void> {
    console.info('Lancement du script...');
    const { flags } = await this.parse(GénérerDocument);

    const readableStream = await ModèleRéponseSignée.générerModèleRéponseAdapter({
      logoDrealInstructrice: flags.logo,
      ...getData(flags.type, flags.logo, this.#faker),
    });

    const outputDir = path.join(this.config.root, 'data');
    fs.mkdirSync(outputDir, { recursive: true });
    const outputPath = path.join(outputDir, `${flags.type}.docx`);
    const writableStream = fs.createWriteStream(outputPath);

    const nodeReadableStream = Stream.Readable.from(readableStream);
    nodeReadableStream.pipe(writableStream);

    writableStream.on('finish', () => {
      console.info('Le fichier a été écrit avec succès:', outputPath);
    });
  }
}

function getData(
  type: TypeDocument,
  dreal: string | undefined,
  faker: Faker,
): ModèleRéponseSignée.ModèleRéponseParType {
  const appelOffre = faker.helpers.arrayElement(appelsOffreData);

  const { nomAutoriteCompetente, serviceAutoriteCompetente } = getInfosAutoritéCompétence(
    dreal as Région.RawType,
  );

  const common = {
    suiviPar: faker.person.fullName(), // user qui édite le document
    suiviParEmail: faker.internet.email(),
    dreal: dreal ?? '',
    refPotentiel: faker.commerce.isbn(),
    nomRepresentantLegal: faker.person.fullName(),
    nomCandidat: faker.person.fullName(),
    adresseCandidat: faker.location.streetAddress(),
    email: faker.internet.email(),
    titrePeriode: appelOffre.periodes[0].title,
    titreAppelOffre: appelOffre.title,
    familles: 'yes' as const,
    titreFamille: '',
    nomProjet: faker.company.name(),
    puissance: faker.number.float({ max: 10, fractionDigits: 2 }).toString(),
    codePostalProjet: faker.location.zipCode(),
    communeProjet: faker.location.city(),
    unitePuissance: 'MWh',
    dateDemande: faker.date.recent().toLocaleDateString('fr-FR'),
    justificationDemande: '',
    dateNotification: new Date().toLocaleDateString('fr-FR'),
    enCopies: 'DREAL concernée ; CRE',
  };

  return match(type)
    .returnType<ModèleRéponseSignée.ModèleRéponseParType>()
    .with('abandon', (type) => ({
      type,
      data: {
        ...common,
        nomAutoriteCompetente,
        serviceAutoriteCompetente,
        status: 'accordé',
        aprèsConfirmation: true,
        referenceParagrapheAbandon:
          appelOffre.donnéesCourriersRéponse.texteEngagementRéalisationEtModalitésAbandon
            ?.référenceParagraphe ?? '!!!MANQUANT!!!',
        contenuParagrapheAbandon:
          appelOffre.donnéesCourriersRéponse.texteEngagementRéalisationEtModalitésAbandon
            ?.dispositions ?? '!!!MANQUANT!!!',
        dateDemandeConfirmation: faker.date.recent().toLocaleDateString('fr-FR'),
        dateConfirmation: faker.date.recent().toLocaleDateString('fr-FR'),
        avecAccordMainlevee: '',
        dateConstitutionGarantiesFinancieres: '',
      },
    }))
    .with('recours', (type) => ({
      type,
      data: {
        ...common,
        nomAutoriteCompetente,
        serviceAutoriteCompetente,
        status: '',
        prixReference: '',
        evaluationCarbone: '',
        isFinancementParticipatif: 'yes' as const,
        isInvestissementParticipatif: 'yes' as const,
        isEngagementParticipatif: 'yes' as const,
        engagementFournitureDePuissanceAlaPointe: 'yes' as const,
        nonInstruit: 'yes' as const,
        motifsElimination: '',
        tarifOuPrimeRetenue: '',
        paragraphePrixReference: '',
        affichageParagrapheECScible: 'yes' as const,
        affichageParagrapheECSplafond: '',
        unitePuissance: '',
        eolien: 'yes' as const,
        AOInnovation: 'yes' as const,
        soumisGF: 'yes' as const,
        renvoiSoumisAuxGarantiesFinancieres: '',
        renvoiDemandeCompleteRaccordement: '',
        renvoiRetraitDesignationGarantieFinancieres: '',
        paragrapheDelaiDerogatoire: '',
        paragrapheAttestationConformite: '',
        paragrapheEngagementIPFPGPFC: '',
        renvoiModification: '',
        delaiRealisationTexte: '',
        isFinancementCollectif: 'yes' as const,
        isGouvernancePartagée: 'yes' as const,
      },
    }))
    .with('mainlevée', (type) => ({
      type,
      data: {
        ...common,
        adresseProjet: common.adresseCandidat,
        emailProjet: common.email,

        contactDreal: '',
        dateCourrier: '',
        referenceProjet: '',
        dateConstitutionGarantiesFinancières: '',
        estMotifAchèvement: true,
        dateTransmissionAuCocontractant: '',
        estMotifAbandon: false,
        dateAbandonAccordé: '',
        estAccordée: true,
        dateMainlevée: '',
        cahierDesChargesReference: '',
      },
    }))
    .with('mise-en-demeure', (type) => ({
      type,
      data: {
        ...common,
        referenceProjet: common.refPotentiel,
        adresseProjet: common.adresseCandidat,
        emailProjet: common.email,
        dateMiseEnDemeure: '',
        contactDreal: '',
        dateLancementAppelOffre: '',
        adresseCompleteProjet: '',
        puissanceProjet: common.puissance,
        paragrapheGF: '',
        garantieFinanciereEnMois: '',
        dateFinGarantieFinanciere: '',
        dateLimiteDepotGF: '',
        cahierDesChargesReference: '',
      },
    }))
    .with('actionnaire', (type) => ({
      type,
      data: {
        ...common,
        nomAutoriteCompetente,
        serviceAutoriteCompetente,
        nouvelActionnaire: faker.person.fullName(),
        referenceParagrapheActionnaire:
          appelOffre.donnéesCourriersRéponse.texteChangementDActionnariat?.référenceParagraphe ??
          '!!!MANQUANT!!!',
        contenuParagrapheActionnaire:
          appelOffre.donnéesCourriersRéponse.texteChangementDActionnariat?.dispositions ??
          '!!!MANQUANT!!!',
        estAccordé: true,
      },
    }))
    .with('puissance', (type) => ({
      type,
      data: {
        ...common,
        nomAutoriteCompetente,
        serviceAutoriteCompetente,
        puissanceInitiale: faker.number.float({ fractionDigits: 3 }).toString(),
        nouvellePuissance: faker.number.float({ fractionDigits: 3 }).toString(),
        puissanceActuelle: faker.number.float({ fractionDigits: 3 }).toString(),
        referenceParagraphePuissance:
          appelOffre.donnéesCourriersRéponse.texteChangementDePuissance?.référenceParagraphe ??
          '!!!MANQUANT!!!',
        contenuParagraphePuissance:
          appelOffre.donnéesCourriersRéponse.texteChangementDePuissance?.dispositions ??
          '!!!MANQUANT!!!',
        estAccordé: true,
      },
    }))
    .with('délai-achèvement', (type) => ({
      type,
      data: {
        ...common,
        nomAutoriteCompetente,
        serviceAutoriteCompetente,
        référenceParagrapheAchèvement:
          appelOffre.donnéesCourriersRéponse.texteDélaiDAchèvement?.référenceParagraphe ??
          '!!!MANQUANT!!!',
        contenuParagrapheAchèvement:
          appelOffre.donnéesCourriersRéponse.texteDélaiDAchèvement?.dispositions ??
          '!!!MANQUANT!!!',
        dateLimiteAchèvementInitiale: faker.date.recent().toLocaleDateString('fr-FR'),
        dateAchèvementDemandée: faker.date.recent().toLocaleDateString('fr-FR'),
        dateLimiteAchèvementActuelle: faker.date.recent().toLocaleDateString('fr-FR'),

        nombreDeMoisDemandé: faker.number.int(),
      },
    }))
    .with('délai-essais', (type) => ({
      type,
      data: {
        ...common,
        nomAutoriteCompetente,
        serviceAutoriteCompetente,
        dateDemande: faker.date.recent().toLocaleDateString('fr-FR'),
        justificationDemande: '',
        nombreDeMoisDemandé: faker.number.int(),
        référenceTexteDélaiPhaseEssai:
          appelOffre.donnéesCourriersRéponse.texteDélaiPhaseEssai?.référenceParagraphe ??
          '!!!MANQUANT!!!',
        contenuTexteDélaiPhaseEssai:
          appelOffre.donnéesCourriersRéponse.texteDélaiPhaseEssai?.dispositions ?? '!!!MANQUANT!!!',
        estAccordé: 'yes',
      },
    }))
    .exhaustive();
}
