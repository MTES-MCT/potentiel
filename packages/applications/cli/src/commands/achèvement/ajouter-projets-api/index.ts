import { writeFile } from 'node:fs/promises';

import { Command } from '@oclif/core';
import { mediator } from 'mediateur';
import z from 'zod';

import { bootstrap } from '@potentiel-applications/bootstrap';
import { DateTime, Email } from '@potentiel-domain/common';
import { Période } from '@potentiel-domain/periode';
import type { Candidature, Lauréat } from '@potentiel-domain/projet';
import { ExportCSV } from '@potentiel-libraries/csv';
import { Option } from '@potentiel-libraries/monads';
import { getLogger } from '@potentiel-libraries/monitoring';

import { dbSchema, s3Schema, stageSchema, throwIfStageProduction } from '#helpers';
import {
  désactiverNotificationsEmail,
  getCandidature,
  getEmailPorteur,
  getProjetsAvecVariantes,
  getScénariosProjet,
  type ProjetJeuDeTest,
  réactiverNotificationsEmail,
} from '#helpers/ajouter-projets-api';
import { générerFauxDocumentPdf } from '#helpers/files';
import {
  attendreFinDesSagas,
  attendreProjections,
  vérifierSubscribersDémarrés,
} from '#helpers/process';

const envSchema = z.object({
  ...stageSchema.shape,
  ...dbSchema.shape,
  ...s3Schema.shape,
});

type ErreurProjet = {
  identifiantProjet?: string;
  identifiantPériode?: string;
  message: string;
};

const getMessageErreur = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

type TraiterLotProps = {
  lot: ReadonlyArray<ProjetJeuDeTest>;
  dateImport: DateTime.RawType;
  dateNotification: DateTime.RawType;
};

type RésultatLot = {
  nombreDeSuccès: number;
  erreurs: Array<ErreurProjet>;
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

const getErrorMessage = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

export class AjouterProjetsApiAchèvementCommand extends Command {
  static override description =
    "Génère sur un environnement de test les projets du jeu de test de l'API achèvement V2 pour EDF OA (à lancer sur une base vide, subscribers démarrés)";

  async init() {
    throwIfStageProduction();
    envSchema.parse(process.env);

    await bootstrap({ middlewares: [] });
  }

  public vérifierProjetPasEnErreur(
    erreurs: Array<ErreurProjet>,
    identifiantProjet: ProjetJeuDeTest['identifiantProjet'],
  ) {
    return !erreurs?.some((e) => e.identifiantProjet === identifiantProjet);
  }

  async run() {
    await vérifierSubscribersDémarrés();

    console.log(
      `🔕 Mails désactivés : ne pas redémarrer les subscribers pendant l'exécution. En cas d'interruption, les redémarrer pour réactiver les mails.`,
    );
    const subscribers = await désactiverNotificationsEmail();

    try {
      await this.ajouterProjets();
    } finally {
      await réactiverNotificationsEmail({ subscribers });
      console.log('🔔 Mails réactivés');
    }
  }

  private async ajouterProjets() {
    const { scénarios, dateImport, dateNotification } = getScénariosProjet();
    const projets = getProjetsAvecVariantes({ scénarios });

    const erreurs: Array<ErreurProjet> = [];
    let nombreDeSuccès = 0;

    // Chaque lot contient une variante de chaque scénario
    const tailleLot = scénarios.length;
    const nombreDeLots = Math.ceil(projets.length / tailleLot);

    for (let index = 0; index < nombreDeLots; index++) {
      console.log(`\n📦 Lot ${index + 1}/${nombreDeLots}`);

      const résultat = await this.traiterLot({
        lot: projets.slice(index * tailleLot, (index + 1) * tailleLot),
        dateImport,
        dateNotification,
      });

      nombreDeSuccès += résultat.nombreDeSuccès;
      erreurs.push(...résultat.erreurs);
    }

    /**
     * 5. Afficher les résultats
     */
    console.log('\n📊 Résultat :');
    console.log(`   📋 ${projets.length} projets à traiter`);
    console.log(`   ✅ ${nombreDeSuccès} succès`);
    console.log(`   ❌ ${projets.length - nombreDeSuccès} en erreur`);

    if (erreurs.length) {
      const csv = await ExportCSV.toCSV({
        data: erreurs,
        fields: ['identifiantProjet', 'identifiantPériode', 'message'],
      });

      await writeFile('erreurs-ajout-projets-api.csv', csv);
      console.log('\n📄 Détail des erreurs dans le fichier erreurs-ajout-projets-api.csv');
    }
  }

  private async traiterLot({
    lot,
    dateImport,
    dateNotification,
  }: TraiterLotProps): Promise<RésultatLot> {
    const logger = getLogger();

    const erreurs: Array<ErreurProjet> = [];

    const ajouterErreur = ({ identifiantProjet, message }: ErreurProjet) => {
      this.warn(`❌ ${identifiantProjet} : ${message}`);
      erreurs.push({ identifiantProjet, message });
    };

    /**
     * 1 - Notifier les candidatures
     */
    console.log(`📥 Import de ${lot.length} candidatures`);

    for (const projet of lot) {
      const candidature = getCandidature(projet);
      try {
        await mediator.send<Candidature.ImporterCandidatureUseCase>({
          type: 'Candidature.UseCase.ImporterCandidature',
          data: {
            ...candidature,
            importéLe: dateImport,
            importéPar: Email.système.formatter(),
          },
        });
      } catch (error) {
        const message = getErrorMessage(error);

        logger.error(
          `❌ Impossible d'importer la candidature ${candidature.identifiantProjetValue} : ${message}`,
        );
        erreurs.push({
          identifiantProjet: candidature.identifiantProjetValue,
          message,
        });
      }
    }

    /**
     * 1 - Notifier les périodes
     */
    const projetsImportés = lot.filter((p) =>
      this.vérifierProjetPasEnErreur(erreurs, p.identifiantProjet),
    );

    // Les sagas déclenchées par la notification consultent la projection de la candidature
    for (const { identifiantProjet } of projetsImportés) {
      await attendreProjections({ identifiantProjet });
    }

    const projetsParPériode: Map<Période.IdentifiantPériode.RawType, ProjetJeuDeTest[]> =
      Map.groupBy(projetsImportés, ({ appelOffre, période }) =>
        Période.IdentifiantPériode.convertirEnValueType(`${appelOffre}#${période}`).formatter(),
      );

    const projetsNotifiés: Array<ProjetJeuDeTest> = [];

    for (const [identifiantPériode, projetsDeLaPériode] of projetsParPériode) {
      console.log(`📣 Notification de la période ${identifiantPériode}`);
      const identifiantProjets = projetsDeLaPériode.map((p) => p.identifiantProjet);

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
        projetsNotifiés.push(...projetsDeLaPériode);
      } catch (error) {
        const message = getErrorMessage(error);

        logger.error(`❌ Impossible de notifier la période ${identifiantPériode} : ${message}`);
        erreurs.push({
          identifiantPériode,
          message,
        });
      }
    }

    /**
     * 3. Attendre l'éxécution des sagas / projections
     */
    console.log(`⏳ Attente des subscribers (si ça dure, vérifier qu'ils sont démarrés)`);

    await attendreFinDesSagas();

    /**
     * 4. Appliquer les usecases nécessaire
     */
    let nombreDeSuccès = 0;

    for (const projet of projetsNotifiés) {
      const { identifiantProjet } = projet;
      console.log(`🛠️  ${identifiantProjet}`);
      try {
        await attendreProjections({ identifiantProjet });

        // Le raccordement est créé par les subscribers suite à la notification du lauréat
        const raccordement = await mediator.send<Lauréat.Raccordement.ConsulterRaccordementQuery>({
          type: 'Lauréat.Raccordement.Query.ConsulterRaccordement',
          data: { identifiantProjetValue: identifiantProjet },
        });

        if (Option.isNone(raccordement)) {
          throw new Error(
            `Le raccordement n'a pas été créé, vérifier les logs des subscribers et que le gestionnaire de réseau existe en base`,
          );
        }

        const maintenant = DateTime.now().formatter();
        const emailPorteur = getEmailPorteur(projet);

        for (const { référence, dateDemandeComplète, dateMiseEnService } of projet.raccordements ??
          []) {
          await attendreProjections({ identifiantProjet });
          await mediator.send<Lauréat.Raccordement.TransmettreDemandeComplèteRaccordementUseCase>({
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
          });

          if (dateMiseEnService) {
            await attendreProjections({ identifiantProjet });
            await mediator.send<Lauréat.Raccordement.TransmettreDateMiseEnServiceUseCase>({
              type: 'Lauréat.Raccordement.UseCase.TransmettreDateMiseEnService',
              data: {
                identifiantProjetValue: identifiantProjet,
                référenceDossierValue: référence,
                dateMiseEnServiceValue: dateMiseEnService,
                transmiseLeValue: maintenant,
                transmiseParValue: Email.système.formatter(),
              },
            });
          }
        }

        if (projet.puissanceModifiée !== undefined) {
          const puissanceValue = projet.puissanceModifiée;
          await attendreProjections({ identifiantProjet });
          await mediator.send<Lauréat.Puissance.ModifierPuissanceUseCase>({
            type: 'Lauréat.Puissance.UseCase.ModifierPuissance',
            data: {
              identifiantProjetValue: identifiantProjet,
              identifiantUtilisateurValue: Email.système.formatter(),
              puissanceValue,
              dateModificationValue: maintenant,
              raisonValue: 'Jeu de test API achèvement EDF OA',
            },
          });
        }

        if (projet.typeReprésentantLégal) {
          const typeReprésentantLégalValue = projet.typeReprésentantLégal;
          await attendreProjections({ identifiantProjet });
          await mediator.send<Lauréat.ReprésentantLégal.ModifierReprésentantLégalUseCase>({
            type: 'Lauréat.ReprésentantLégal.UseCase.ModifierReprésentantLégal',
            data: {
              identifiantProjetValue: identifiantProjet,
              identifiantUtilisateurValue: Email.système.formatter(),
              nomReprésentantLégalValue: `Représentant légal ${projet.numéroCRE}`,
              typeReprésentantLégalValue,
              dateModificationValue: maintenant,
              raisonValue: 'Jeu de test API achèvement EDF OA',
            },
          });
        }

        if (projet.achèvement) {
          const { initiéLe } = projet.achèvement;
          await attendreProjections({ identifiantProjet });
          await mediator.send<Lauréat.Achèvement.InitierAchèvementUseCase>({
            type: 'Lauréat.Achèvement.UseCase.InitierAchèvement',
            data: {
              identifiantProjetValue: identifiantProjet,
              initiéLeValue: initiéLe,
              initiéParValue: emailPorteur,
            },
          });
        }

        if (projet.abandon) {
          await attendreProjections({ identifiantProjet });
          await mediator.send<Lauréat.Abandon.DemanderAbandonUseCase>({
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
          });

          if (projet.abandon === 'accordé') {
            await attendreProjections({ identifiantProjet });
            await mediator.send<Lauréat.Abandon.AccorderAbandonUseCase>({
              type: 'Lauréat.Abandon.UseCase.AccorderAbandon',
              data: {
                identifiantProjetValue: identifiantProjet,
                identifiantUtilisateurValue: Email.système.formatter(),
                rôleUtilisateurValue: 'dgec-validateur',
                dateAccordValue: DateTime.now().formatter(),
                réponseSignéeValue: await générerPièceJointe({
                  titre: "Réponse signée à la demande d'abandon",
                  identifiantProjet,
                }),
              },
            });
          }
        }

        if (projet.achèvement?.dateAchèvement) {
          const dateAchèvementValue = projet.achèvement.dateAchèvement;
          await attendreProjections({ identifiantProjet });
          await mediator.send<Lauréat.Achèvement.TransmettreDateAchèvementUseCase>({
            type: 'Lauréat.Achèvement.UseCase.TransmettreDateAchèvement',
            data: {
              identifiantProjetValue: identifiantProjet,
              dateAchèvementValue,
              transmiseLeValue: DateTime.now().formatter(),
              transmiseParValue: Email.système.formatter(),
            },
          });
        }

        nombreDeSuccès++;
      } catch (error) {
        ajouterErreur({ identifiantProjet, message: getMessageErreur(error) });
      }
    }

    return { nombreDeSuccès, erreurs };
  }
}
