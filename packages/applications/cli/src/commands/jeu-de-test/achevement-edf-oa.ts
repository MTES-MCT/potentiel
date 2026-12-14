import { setTimeout as attendre } from 'node:timers/promises';

import { Command, Flags } from '@oclif/core';
import { mediator } from 'mediateur';
import z from 'zod';

import { bootstrap } from '@potentiel-applications/bootstrap';
import { DateTime, Email } from '@potentiel-domain/common';
import type { Période } from '@potentiel-domain/periode';
import type { Candidature, Lauréat } from '@potentiel-domain/projet';
import { Option } from '@potentiel-libraries/monads';

import { dbSchema, s3Schema, stageSchema, throwIfStageProduction } from '#helpers';
import { générerFauxDocumentPdf } from '#helpers/files';
import {
  construireCandidature,
  construireEmailPorteur,
  construireIdentifiantProjet,
  type ProjetJeuDeTest,
  scénarioAchèvementEdfOa,
} from '#helpers/jeu-de-test';

const envSchema = z.object({
  ...stageSchema.shape,
  ...dbSchema.shape,
  ...s3Schema.shape,
});

const DÉLAI_ENTRE_VÉRIFICATIONS_EN_MS = 2_000;

type RésultatProjet = {
  identifiantProjet: string;
  casCouvert: string;
  statutAttendu: 'actif' | 'achevé' | 'abandonné';
  achèvementEnAttenteAttendu: boolean;
  erreurs: Array<string>;
};

type GénérerPièceJointeProps = {
  titre: string;
  identifiantProjet: string;
};

const générerPièceJointe = async ({ titre, identifiantProjet }: GénérerPièceJointeProps) => ({
  content: await générerFauxDocumentPdf({
    titre,
    sousTitre: identifiantProjet,
    contenu: `Document généré pour le jeu de test de l'API achèvement EDF OA`,
  }),
  format: 'application/pdf',
});

const estPrêt = async (identifiantProjet: string) => {
  const [lauréat, raccordement, représentantLégal, puissance] = await Promise.all([
    mediator.send<Lauréat.ConsulterLauréatQuery>({
      type: 'Lauréat.Query.ConsulterLauréat',
      data: { identifiantProjet },
    }),
    mediator.send<Lauréat.Raccordement.ConsulterRaccordementQuery>({
      type: 'Lauréat.Raccordement.Query.ConsulterRaccordement',
      data: { identifiantProjetValue: identifiantProjet },
    }),
    mediator.send<Lauréat.ReprésentantLégal.ConsulterReprésentantLégalQuery>({
      type: 'Lauréat.ReprésentantLégal.Query.ConsulterReprésentantLégal',
      data: { identifiantProjet },
    }),
    mediator.send<Lauréat.Puissance.ConsulterPuissanceQuery>({
      type: 'Lauréat.Puissance.Query.ConsulterPuissance',
      data: { identifiantProjet },
    }),
  ]);

  return [lauréat, raccordement, représentantLégal, puissance].every(Option.isSome);
};

export class JeuDeTestAchèvementEdfOaCommand extends Command {
  static override description =
    "Génère sur un environnement de test les projets du jeu de test de l'API achèvement V2 pour EDF OA (à lancer sur une base vide, subscribers démarrés)";

  static override flags = {
    timeout: Flags.integer({
      default: 300,
      description:
        'Durée maximale (en secondes) d’attente de la création des lauréats par les subscribers',
    }),
  };

  async init() {
    throwIfStageProduction();
    envSchema.parse(process.env);

    await bootstrap({ middlewares: [] });
  }

  async run() {
    const { flags } = await this.parse(JeuDeTestAchèvementEdfOaCommand);
    const { projets, dateImport, dateNotification } = scénarioAchèvementEdfOa;

    const résultats = new Map<string, RésultatProjet>(
      projets.map((projet) => [
        construireIdentifiantProjet(projet),
        {
          identifiantProjet: construireIdentifiantProjet(projet),
          casCouvert: projet.casCouvert,
          statutAttendu:
            projet.abandon === 'accordé'
              ? 'abandonné'
              : projet.achèvement?.dateAchèvement
                ? 'achevé'
                : 'actif',
          achèvementEnAttenteAttendu: !!projet.achèvement && !projet.achèvement.dateAchèvement,
          erreurs: [],
        },
      ]),
    );

    const exécuterÉtape = async (
      identifiantProjet: string,
      étape: string,
      action: () => Promise<void>,
    ) => {
      try {
        await action();
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.warn(`❌ ${identifiantProjet} - ${étape} : ${message}`);
        résultats.get(identifiantProjet)?.erreurs.push(`${étape} : ${message}`);
      }
    };

    this.log(`📥 Import de ${projets.length} candidatures`);
    for (const projet of projets) {
      const candidature = construireCandidature(projet);
      await exécuterÉtape(candidature.identifiantProjetValue, 'import', () =>
        mediator.send<Candidature.ImporterCandidatureUseCase>({
          type: 'Candidature.UseCase.ImporterCandidature',
          data: {
            ...candidature,
            importéLe: dateImport,
            importéPar: Email.système.formatter(),
          },
        }),
      );
    }

    const projetsImportés = projets.filter(
      (projet) => résultats.get(construireIdentifiantProjet(projet))?.erreurs.length === 0,
    );

    const projetsParPériode = Map.groupBy(
      projetsImportés,
      ({ appelOffre, période }): Période.IdentifiantPériode.RawType => `${appelOffre}#${période}`,
    );

    for (const [identifiantPériode, projetsDeLaPériode] of projetsParPériode) {
      this.log(`📣 Notification de la période ${identifiantPériode}`);
      const identifiantProjets = projetsDeLaPériode.map(construireIdentifiantProjet);

      try {
        await mediator.send<Période.NotifierPériodeUseCase>({
          type: 'Période.UseCase.NotifierPériode',
          data: {
            identifiantPériodeValue: identifiantPériode,
            identifiantCandidatureValues: identifiantProjets,
            notifiéeLeValue: dateNotification,
            notifiéeParValue: Email.système.formatter(),
            validateurValue: { fonction: 'Système', nomComplet: 'Système' },
          },
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.warn(`❌ Notification de la période ${identifiantPériode} : ${message}`);
        for (const identifiantProjet of identifiantProjets) {
          résultats.get(identifiantProjet)?.erreurs.push(`notification : ${message}`);
        }
      }
    }

    const projetsNotifiés = projetsImportés.filter(
      (projet) => résultats.get(construireIdentifiantProjet(projet))?.erreurs.length === 0,
    );

    await this.attendreLesLauréats(projetsNotifiés.map(construireIdentifiantProjet), flags.timeout);

    for (const projet of projetsNotifiés) {
      const identifiantProjet = construireIdentifiantProjet(projet);
      this.log(`🛠️  ${identifiantProjet}`);
      await this.appliquerÉtapes({ projet, identifiantProjet, exécuterÉtape });
    }

    this.log('\n📋 Récapitulatif du jeu de test');
    console.table(
      [...résultats.values()].map(
        ({
          identifiantProjet,
          casCouvert,
          statutAttendu,
          achèvementEnAttenteAttendu,
          erreurs,
        }) => ({
          identifiantProjet,
          casCouvert,
          statutAttendu,
          achèvementEnAttenteAttendu,
          erreurs: erreurs.length ? erreurs.join(' | ') : '✅',
        }),
      ),
    );
  }

  private async attendreLesLauréats(identifiantProjets: Array<string>, timeoutEnSecondes: number) {
    this.log(`⏳ Attente de la création des lauréats par les subscribers`);
    const limite = Date.now() + timeoutEnSecondes * 1_000;
    let enAttente = identifiantProjets;

    while (enAttente.length > 0 && Date.now() < limite) {
      const prêts = await Promise.all(enAttente.map(estPrêt));
      enAttente = enAttente.filter((_, index) => !prêts[index]);

      if (enAttente.length > 0) {
        await attendre(DÉLAI_ENTRE_VÉRIFICATIONS_EN_MS);
      }
    }

    if (enAttente.length > 0) {
      this.warn(
        `Lauréats incomplets après ${timeoutEnSecondes}s (les étapes suivantes risquent d'échouer) : ${enAttente.join(', ')}`,
      );
    }
  }

  private async appliquerÉtapes({
    projet,
    identifiantProjet,
    exécuterÉtape,
  }: AppliquerÉtapesProps) {
    const maintenant = DateTime.now().formatter();
    const emailPorteur = construireEmailPorteur(projet);

    for (const { référence, dateDemandeComplète, dateMiseEnService } of projet.raccordements ??
      []) {
      await exécuterÉtape(identifiantProjet, `DCR ${référence}`, async () =>
        mediator.send<Lauréat.Raccordement.TransmettreDemandeComplèteRaccordementUseCase>({
          type: 'Lauréat.Raccordement.UseCase.TransmettreDemandeComplèteRaccordement',
          data: {
            identifiantProjetValue: identifiantProjet,
            référenceDossierValue: référence,
            dateQualificationValue: dateDemandeComplète,
            accuséRéceptionValue: await générerPièceJointe({
              titre: 'Accusé de réception de la demande complète de raccordement',
              identifiantProjet,
            }),
            transmiseParValue: Email.système.formatter(),
          },
        }),
      );

      if (dateMiseEnService) {
        await exécuterÉtape(identifiantProjet, `MES ${référence}`, () =>
          mediator.send<Lauréat.Raccordement.TransmettreDateMiseEnServiceUseCase>({
            type: 'Lauréat.Raccordement.UseCase.TransmettreDateMiseEnService',
            data: {
              identifiantProjetValue: identifiantProjet,
              référenceDossierValue: référence,
              dateMiseEnServiceValue: dateMiseEnService,
              transmiseLeValue: maintenant,
              transmiseParValue: Email.système.formatter(),
            },
          }),
        );
      }
    }

    if (projet.puissanceModifiée !== undefined) {
      const puissanceValue = projet.puissanceModifiée;
      await exécuterÉtape(identifiantProjet, 'modification puissance', () =>
        mediator.send<Lauréat.Puissance.ModifierPuissanceUseCase>({
          type: 'Lauréat.Puissance.UseCase.ModifierPuissance',
          data: {
            identifiantProjetValue: identifiantProjet,
            identifiantUtilisateurValue: Email.système.formatter(),
            puissanceValue,
            dateModificationValue: maintenant,
            raisonValue: 'Jeu de test API achèvement EDF OA',
          },
        }),
      );
    }

    if (projet.typeReprésentantLégal) {
      const typeReprésentantLégalValue = projet.typeReprésentantLégal;
      await exécuterÉtape(identifiantProjet, 'modification représentant légal', () =>
        mediator.send<Lauréat.ReprésentantLégal.ModifierReprésentantLégalUseCase>({
          type: 'Lauréat.ReprésentantLégal.UseCase.ModifierReprésentantLégal',
          data: {
            identifiantProjetValue: identifiantProjet,
            identifiantUtilisateurValue: Email.système.formatter(),
            nomReprésentantLégalValue: `Représentant ${projet.numéroCRE}`,
            typeReprésentantLégalValue,
            dateModificationValue: maintenant,
            raisonValue: 'Jeu de test API achèvement EDF OA',
          },
        }),
      );
    }

    if (projet.achèvement) {
      const { initiéLe } = projet.achèvement;
      await exécuterÉtape(identifiantProjet, 'initiation achèvement', () =>
        mediator.send<Lauréat.Achèvement.InitierAchèvementUseCase>({
          type: 'Lauréat.Achèvement.UseCase.InitierAchèvement',
          data: {
            identifiantProjetValue: identifiantProjet,
            initiéLeValue: initiéLe,
            initiéParValue: emailPorteur,
          },
        }),
      );
    }

    if (projet.abandon) {
      await exécuterÉtape(identifiantProjet, 'demande abandon', async () =>
        mediator.send<Lauréat.Abandon.DemanderAbandonUseCase>({
          type: 'Lauréat.Abandon.UseCase.DemanderAbandon',
          data: {
            identifiantProjetValue: identifiantProjet,
            identifiantUtilisateurValue: emailPorteur,
            dateDemandeValue: maintenant,
            raisonValue: 'Jeu de test API achèvement EDF OA',
            pièceJustificativeValue: await générerPièceJointe({
              titre: "Pièce justificative de la demande d'abandon",
              identifiantProjet,
            }),
          },
        }),
      );

      if (projet.abandon === 'accordé') {
        await exécuterÉtape(identifiantProjet, 'accord abandon', async () =>
          mediator.send<Lauréat.Abandon.AccorderAbandonUseCase>({
            type: 'Lauréat.Abandon.UseCase.AccorderAbandon',
            data: {
              identifiantProjetValue: identifiantProjet,
              identifiantUtilisateurValue: Email.système.formatter(),
              rôleUtilisateurValue: 'admin',
              dateAccordValue: DateTime.now().formatter(),
              réponseSignéeValue: await générerPièceJointe({
                titre: "Réponse signée à la demande d'abandon",
                identifiantProjet,
              }),
            },
          }),
        );
      }
    }

    if (projet.achèvement?.dateAchèvement) {
      const dateAchèvementValue = projet.achèvement.dateAchèvement;
      await exécuterÉtape(identifiantProjet, 'transmission date achèvement', () =>
        mediator.send<Lauréat.Achèvement.TransmettreDateAchèvementUseCase>({
          type: 'Lauréat.Achèvement.UseCase.TransmettreDateAchèvement',
          data: {
            identifiantProjetValue: identifiantProjet,
            dateAchèvementValue,
            transmiseLeValue: DateTime.now().formatter(),
            transmiseParValue: Email.système.formatter(),
          },
        }),
      );
    }
  }
}

type AppliquerÉtapesProps = {
  projet: ProjetJeuDeTest;
  identifiantProjet: string;
  exécuterÉtape: (
    identifiantProjet: string,
    étape: string,
    action: () => Promise<void>,
  ) => Promise<void>;
};
