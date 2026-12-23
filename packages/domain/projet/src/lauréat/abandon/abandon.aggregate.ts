import { match } from 'ts-pattern';

import { DateTime, Email } from '@potentiel-domain/common';
import { AbstractAggregate, type AggregateType } from '@potentiel-domain/core';
import { Role } from '@potentiel-domain/utilisateur';

import { IdentifiantProjet, Lauréat } from '#projet';
import { RôleNonAutoriséPourAccorderMainlevéeError } from '../garanties-financières/mainlevée/mainlevéeGarantiesFinancières.error.js';
import type { LauréatAggregate } from '../lauréat.aggregate.js';
import { TypeTâche } from '../tâche/index.js';
import type { TâcheAggregate } from '../tâche/tâche.aggregate.js';
import { dateLégaleMaxTransimissionPreuveRecandidature } from './abandon.constant.js';
import {
  AbandonDéjàEnInstructionAvecLeMêmeUtilisateurDgecError,
  AbandonNonArchivéError,
  AbandonPasDansUnContexteDeRecandidatureError,
  AucunAbandonEnCours,
  DateLégaleTransmissionPreuveRecandidatureDépasséeError,
  DemandePreuveRecandidautreDéjàTransmise,
  PièceJustificativeObligatoireError,
  PreuveRecandidautreDéjàTransmise,
  ProjetNonNotifiéError,
  ProjetNotifiéAprèsLaDateMaximumError,
  ProjetNotifiéAvantLaDateMinimumError,
  TranmissionPreuveRecandidatureImpossibleError,
} from './abandon.error.js';
import type { AbandonEvent } from './abandon.event.js';
import type { AbandonAccordéEvent } from './demande/accorder/accorderAbandon.event.js';
import type { AccorderOptions } from './demande/accorder/accorderAbandon.option.js';
import type { AbandonAnnuléEvent } from './demande/annuler/annulerAbandon.event.js';
import type { AnnulerOptions } from './demande/annuler/annulerAbandon.option.js';
import type { ArchiverOptions } from './demande/archiver/archiverAbandon.option.js';
import type { ConfirmerOptions } from './demande/confirmer/confirmerAbandon.option.js';
import type {
  AbandonDemandéEvent,
  AbandonDemandéEventV1,
} from './demande/demander/demanderAbandon.event.js';
import type { DemanderOptions } from './demande/demander/demanderAbandon.option.js';
import type { DemanderConfirmationOptions } from './demande/demanderConfirmation/demanderConfirmation.option.js';
import type { DésarchiverOptions } from './demande/désarchiver/désarchiverAbandon.option.js';
import type { AbandonPasséEnInstructionEvent } from './demande/instruire/instruireAbandon.event.js';
import type { InstruireOptions } from './demande/instruire/instruireAbandon.option.js';
import type { AbandonRejetéEvent } from './demande/rejeter/rejeterAbandon.event.js';
import type { RejeterOptions } from './demande/rejeter/rejeterAbandon.option.js';
import type { DemanderPreuveRecandidatureOptions } from './demanderPreuveRecandidature/demanderPreuveRecandidature.option.js';
import {
  type AbandonConfirméEvent,
  AutoritéCompétente,
  type ConfirmationAbandonDemandéeEvent,
  type PreuveRecandidatureDemandéeEvent,
  type PreuveRecandidatureTransmiseEvent,
  StatutAbandon,
} from './index.js';
import type { TransmettrePreuveRecandidatureOptions } from './transmettrePreuveRecandidature/transmettrePreuveRecandidature.option.js';

export class AbandonAggregate extends AbstractAggregate<AbandonEvent, 'abandon', LauréatAggregate> {
  #statut: StatutAbandon.ValueType = StatutAbandon.inconnu;
  #demande?: {
    recandidature: boolean;
    confirmation?: { confirmée: boolean };
    preuveRecandidature?: IdentifiantProjet.ValueType;

    instruction?: {
      instruitPar: Email.ValueType;
    };
  };

  #tâcheConfirmerAbandon!: AggregateType<TâcheAggregate>;
  #tâcheTransmettrePreuveRecandidature!: AggregateType<TâcheAggregate>;

  async init() {
    this.#tâcheConfirmerAbandon = await this.lauréat.loadTâche(TypeTâche.abandonConfirmer.type);
    this.#tâcheTransmettrePreuveRecandidature = await this.lauréat.loadTâche(
      TypeTâche.abandonTransmettrePreuveRecandidature.type,
    );
  }

  get autoritéCompétente(): AutoritéCompétente.ValueType {
    return AutoritéCompétente.convertirEnValueType(
      this.lauréat.projet.cahierDesChargesActuel.getAutoritéCompétente({ domain: 'abandon' }),
    );
  }

  get statut() {
    return this.#statut;
  }

  get lauréat() {
    return this.parent;
  }

  async demander({
    identifiantUtilisateur,
    dateDemande,
    pièceJustificative,
    raison,
    ppaSignalé,
  }: DemanderOptions) {
    this.lauréat.vérifierQueLeLauréatExiste();
    this.lauréat.vérifierNonAchevé();
    this.lauréat.projet.cahierDesChargesActuel.vérifierQueLeChangementEstPossible(
      'demande',
      'abandon',
    );

    this.statut.vérifierQueLeChangementDeStatutEstPossibleEn(StatutAbandon.demandé);

    if (!pièceJustificative) {
      throw new PièceJustificativeObligatoireError();
    }

    const event: AbandonDemandéEvent = {
      type: 'AbandonDemandé-V2',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        pièceJustificative: pièceJustificative && {
          format: pièceJustificative.format,
        },
        raison,
        demandéLe: dateDemande.formatter(),
        demandéPar: identifiantUtilisateur.formatter(),
        ppaSignalé,
      },
    };

    await this.publish(event);
    await this.lauréat.achèvement.annulerTâchesPlanifiéesRappelsÉchéance();

    if (!ppaSignalé && !this.lauréat.powerPurchaseAgreement.estPartiEnPPA) {
      await this.lauréat.raccordement.annulerTâchesEtTâchesPlanifiées();
    }

    if (ppaSignalé) {
      await this.lauréat.powerPurchaseAgreement.signaler({
        signaléLe: dateDemande,
        signaléPar: identifiantUtilisateur,
        rôleUtilisateur: Role.porteur,
      });
    }
  }

  async accorder({
    dateAccord,
    identifiantUtilisateur,
    réponseSignée,
    rôleUtilisateur,
    ppaSignalé,
    ppaAnnulé,
    accorderMainlevéeGarantiesFinancières,
  }: AccorderOptions) {
    this.statut.vérifierQueLeChangementDeStatutEstPossibleEn(StatutAbandon.accordé);
    this.autoritéCompétente.peutInstruire(rôleUtilisateur);

    if (accorderMainlevéeGarantiesFinancières) {
      if (!rôleUtilisateur.aLaPermission('garantiesFinancières.mainlevée.accorder')) {
        throw new RôleNonAutoriséPourAccorderMainlevéeError();
      }

      this.lauréat.garantiesFinancières.vérifierQueLesGarantiesFinancièresPeuventÊtreLevées(
        Lauréat.GarantiesFinancières.StatutMainlevéeGarantiesFinancières.accordé,
      );
    }

    const event: AbandonAccordéEvent = {
      type: 'AbandonAccordé-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        réponseSignée: {
          format: réponseSignée.format,
        },
        accordéLe: dateAccord.formatter(),
        accordéPar: identifiantUtilisateur.formatter(),
        ppaSignalé,
        ppaAnnulé,
        mainlevéeGarantiesFinancièresAccordée: accorderMainlevéeGarantiesFinancières,
      },
    };

    await this.publish(event);

    // TODO: Il faut attendre un peu ici car sinon l'exécution des projecteurs risque se faire en même temps
    // et générer des projections avec des données erronées
    // Idéalement il ne faudrait pas avoir des projecteur qui s'exécute en parallèle
    await new Promise((resolve) => setTimeout(resolve, 100));

    if (this.#demande?.recandidature) {
      await this.demanderPreuveRecandidature({
        dateDemande: dateAccord,
      });
    }

    await this.supprimerDemandeChangement({
      dateSuppression: dateAccord,
      identifiantUtilisateur,
    });

    if (!this.lauréat.powerPurchaseAgreement.estPartiEnPPA) {
      await this.lauréat.raccordement.supprimerRaccordement('abandon');
    }

    await this.lauréat.garantiesFinancières.annulerTâchesEtTâchesPlanifiées();
    await this.lauréat.modifierStatut({
      modifiéLe: dateAccord,
      statut: Lauréat.StatutLauréat.abandonné,
      modifiéPar: Email.système,
    });

    if (accorderMainlevéeGarantiesFinancières) {
      await this.lauréat.garantiesFinancières.accorderMainlevée({
        accordéLe: dateAccord,
        accordéPar: identifiantUtilisateur,
        motif: Lauréat.GarantiesFinancières.MotifMainlevéeGarantiesFinancières.projetAbandonné,
        réponseSignée: {
          format: réponseSignée.format,
        },
      });
    }

    if (ppaSignalé) {
      await this.lauréat.powerPurchaseAgreement.signaler({
        signaléLe: dateAccord,
        signaléPar: identifiantUtilisateur,
        rôleUtilisateur,
      });
    }

    if (ppaAnnulé) {
      await this.lauréat.powerPurchaseAgreement.annulerSignalementPowerPurchaseAgreement({
        annuléLe: dateAccord,
        annuléPar: identifiantUtilisateur,
      });
    }
  }

  async demanderPreuveRecandidature({ dateDemande }: DemanderPreuveRecandidatureOptions) {
    if (!this.#demande) {
      throw new AucunAbandonEnCours();
    }
    if (dateDemande.estUltérieureÀ(dateLégaleMaxTransimissionPreuveRecandidature)) {
      throw new DateLégaleTransmissionPreuveRecandidatureDépasséeError();
    }

    if (this.#demande?.preuveRecandidature) {
      throw new DemandePreuveRecandidautreDéjàTransmise();
    }

    const event: PreuveRecandidatureDemandéeEvent = {
      type: 'PreuveRecandidatureDemandée-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        demandéeLe: dateDemande.formatter(),
      },
    };

    await this.publish(event);

    await this.#tâcheTransmettrePreuveRecandidature.ajouter();
  }

  async transmettrePreuveRecandidature({
    preuveRecandidature,
    identifiantUtilisateur,
    dateTransmissionPreuveRecandidature,
  }: TransmettrePreuveRecandidatureOptions) {
    preuveRecandidature.candidature.vérifierQueLaCandidatureExiste();

    if (!this.#demande?.recandidature) {
      throw new AbandonPasDansUnContexteDeRecandidatureError();
    }

    if (this.#demande?.preuveRecandidature) {
      throw new PreuveRecandidautreDéjàTransmise();
    }

    if (!this.statut.estAccordé()) {
      throw new TranmissionPreuveRecandidatureImpossibleError();
    }

    if (!preuveRecandidature.candidature.estNotifiée) {
      throw new ProjetNonNotifiéError();
    }

    if (
      preuveRecandidature.candidature.notifiéeLe.estAntérieurÀ(
        DateTime.convertirEnValueType(new Date('2023-12-15')),
      )
    ) {
      throw new ProjetNotifiéAvantLaDateMinimumError();
    }

    if (
      preuveRecandidature.candidature.notifiéeLe.estUltérieureÀ(
        DateTime.convertirEnValueType(new Date('2025-03-31')),
      )
    ) {
      throw new ProjetNotifiéAprèsLaDateMaximumError();
    }

    const event: Lauréat.Abandon.PreuveRecandidatureTransmiseEvent = {
      type: 'PreuveRecandidatureTransmise-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        preuveRecandidature: preuveRecandidature.identifiantProjet.formatter(),
        transmisePar: identifiantUtilisateur.formatter(),
        transmiseLe: dateTransmissionPreuveRecandidature.formatter(),
      },
    };

    await this.publish(event);

    await this.#tâcheTransmettrePreuveRecandidature.achever();
  }

  async demanderConfirmation({
    dateDemande,
    identifiantUtilisateur,
    réponseSignée,
    rôleUtilisateur,
  }: DemanderConfirmationOptions) {
    this.statut.vérifierQueLeChangementDeStatutEstPossibleEn(
      Lauréat.Abandon.StatutAbandon.confirmationDemandée,
    );
    this.autoritéCompétente.peutInstruire(rôleUtilisateur);

    const event: Lauréat.Abandon.ConfirmationAbandonDemandéeEvent = {
      type: 'ConfirmationAbandonDemandée-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        réponseSignée: {
          format: réponseSignée.format,
        },
        confirmationDemandéeLe: dateDemande.formatter(),
        confirmationDemandéePar: identifiantUtilisateur.formatter(),
      },
    };

    await this.publish(event);

    await this.#tâcheConfirmerAbandon.ajouter();
  }

  async confirmer({ dateConfirmation, identifiantUtilisateur }: ConfirmerOptions) {
    this.statut.vérifierQueLeChangementDeStatutEstPossibleEn(
      Lauréat.Abandon.StatutAbandon.confirmé,
    );

    const event: Lauréat.Abandon.AbandonConfirméEvent = {
      type: 'AbandonConfirmé-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        confirméLe: dateConfirmation.formatter(),
        confirméPar: identifiantUtilisateur.formatter(),
      },
    };

    await this.publish(event);

    await this.#tâcheConfirmerAbandon.achever();
  }

  async passerEnInstruction({
    dateInstruction,
    identifiantUtilisateur,
    rôleUtilisateur,
  }: InstruireOptions) {
    this.statut.vérifierQueLeChangementDeStatutEstPossibleEn(
      Lauréat.Abandon.StatutAbandon.enInstruction,
    );
    this.autoritéCompétente.peutInstruire(rôleUtilisateur);

    if (this.#demande?.instruction?.instruitPar.estÉgaleÀ(identifiantUtilisateur)) {
      throw new AbandonDéjàEnInstructionAvecLeMêmeUtilisateurDgecError();
    }

    const event: Lauréat.Abandon.AbandonPasséEnInstructionEvent = {
      type: 'AbandonPasséEnInstruction-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        passéEnInstructionLe: dateInstruction.formatter(),
        passéEnInstructionPar: identifiantUtilisateur.formatter(),
      },
    };

    await this.publish(event);
  }

  async annuler({ dateAnnulation, identifiantUtilisateur }: AnnulerOptions) {
    this.statut.vérifierQueLeChangementDeStatutEstPossibleEn(Lauréat.Abandon.StatutAbandon.annulé);

    const event: Lauréat.Abandon.AbandonAnnuléEvent = {
      type: 'AbandonAnnulé-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        annuléLe: dateAnnulation.formatter(),
        annuléPar: identifiantUtilisateur.formatter(),
      },
    };

    await this.publish(event);
    await this.lauréat.achèvement.planifierTâchesRappelsÉchéance(
      this.lauréat.achèvement.dateAchèvementPrévisionnel.dateTime,
    );
    await this.lauréat.raccordement.mettreÀJourTâchesEtTâchesPlanifiées({
      inclureTâcheGestionnaireRéseauInconnu: true,
    });

    if (this.lauréat.powerPurchaseAgreement.aÉtéSignaléParLePorteur) {
      await this.lauréat.powerPurchaseAgreement.annulerSignalementPowerPurchaseAgreement({
        annuléLe: dateAnnulation,
        annuléPar: identifiantUtilisateur,
      });
    }
  }

  async archiver({ dateArchivage, identifiantUtilisateur, rôleUtilisateur }: ArchiverOptions) {
    this.statut.vérifierQueLeChangementDeStatutEstPossibleEn(StatutAbandon.archivé);
    this.autoritéCompétente.peutInstruire(rôleUtilisateur);
    const statutPrécédent = this.statut;
    await this.publish({
      type: 'AbandonArchivé-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        archivéLe: dateArchivage.formatter(),
        archivéPar: identifiantUtilisateur.formatter(),
      },
    });
    if (statutPrécédent.estConfirmationDemandée()) {
      await this.#tâcheConfirmerAbandon.achever();
    }
  }

  async désarchiver({
    dateDésarchivage,
    identifiantUtilisateur,
    rôleUtilisateur,
  }: DésarchiverOptions) {
    this.autoritéCompétente.peutInstruire(rôleUtilisateur);
    if (!this.statut.estArchivé()) {
      throw new AbandonNonArchivéError();
    }
    await this.publish({
      type: 'AbandonDésarchivé-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        désarchivéLe: dateDésarchivage.formatter(),
        désarchivéPar: identifiantUtilisateur.formatter(),
      },
    });
    if (this.statut.estConfirmationDemandée()) {
      await this.#tâcheConfirmerAbandon.ajouter();
    }
  }

  async rejeter({
    identifiantUtilisateur,
    dateRejet,
    réponseSignée,
    rôleUtilisateur,
  }: RejeterOptions) {
    this.statut.vérifierQueLeChangementDeStatutEstPossibleEn(Lauréat.Abandon.StatutAbandon.rejeté);
    this.autoritéCompétente.peutInstruire(rôleUtilisateur);

    const event: Lauréat.Abandon.AbandonRejetéEvent = {
      type: 'AbandonRejeté-V1',
      payload: {
        identifiantProjet: this.lauréat.projet.identifiantProjet.formatter(),
        réponseSignée: {
          format: réponseSignée.format,
        },
        rejetéLe: dateRejet.formatter(),
        rejetéPar: identifiantUtilisateur.formatter(),
      },
    };

    await this.publish(event);
    await this.lauréat.achèvement.planifierTâchesRappelsÉchéance(
      this.lauréat.achèvement.dateAchèvementPrévisionnel.dateTime,
    );
    await this.lauréat.raccordement.mettreÀJourTâchesEtTâchesPlanifiées({
      inclureTâcheGestionnaireRéseauInconnu: true,
    });

    if (this.lauréat.powerPurchaseAgreement.aÉtéSignaléParLePorteur) {
      await this.lauréat.powerPurchaseAgreement.annulerSignalementPowerPurchaseAgreement({
        annuléLe: dateRejet,
        annuléPar: identifiantUtilisateur,
      });
    }
  }

  async supprimerDemandeChangement({
    dateSuppression,
    identifiantUtilisateur,
  }: {
    dateSuppression: DateTime.ValueType;
    identifiantUtilisateur: Email.ValueType;
  }) {
    await this.lauréat.puissance.supprimerDemandeChangement({
      dateSuppression,
      identifiantUtilisateur,
    });

    await this.lauréat.actionnaire.supprimerDemandeChangement({
      dateSuppression,
      identifiantUtilisateur,
    });

    await this.lauréat.représentantLégal.supprimerDemandeChangement({
      dateSuppression,
      identifiantUtilisateur,
    });

    await this.lauréat.délai.supprimerDemandesDélai({
      dateSuppression,
      identifiantUtilisateur,
    });
  }

  apply(event: AbandonEvent): void {
    match(event)
      .with({ type: 'AbandonDemandé-V1' }, this.applyAbandonDemandéV1.bind(this))
      .with({ type: 'AbandonDemandé-V2' }, this.applyAbandonDemandéV2.bind(this))
      .with({ type: 'AbandonAccordé-V1' }, this.applyAbandonAccordéV1.bind(this))
      .with({ type: 'AbandonRejeté-V1' }, this.applyAbandonRejetéV1.bind(this))
      .with({ type: 'AbandonAnnulé-V1' }, this.applyAbandonAnnuléV1.bind(this))
      .with(
        { type: 'AbandonPasséEnInstruction-V1' },
        this.applyAbandonPasséEnInstructionV1.bind(this),
      )
      .with(
        { type: 'PreuveRecandidatureDemandée-V1' },
        this.applyPreuveRecandidatureDemandéeV1.bind(this),
      )
      .with(
        { type: 'PreuveRecandidatureTransmise-V1' },
        this.applyPreuveRecandidatureTransmiseV1.bind(this),
      )
      .with(
        {
          type: 'ConfirmationAbandonDemandée-V1',
        },
        this.applyConfirmationAbandonDemandéeV1.bind(this),
      )
      .with({ type: 'AbandonConfirmé-V1' }, this.applyAbandonConfirméEventV1.bind(this))
      .with({ type: 'AbandonArchivé-V1' }, this.applyAbandonArchivéV1.bind(this))
      .with({ type: 'AbandonDésarchivé-V1' }, this.applyAbandonDésarchivéV1.bind(this))
      .exhaustive();
  }

  private applyAbandonDemandéV1({ payload: { recandidature } }: AbandonDemandéEventV1) {
    this.#statut = StatutAbandon.demandé;
    this.#demande = {
      recandidature,
    };
  }

  private applyAbandonDemandéV2(_: AbandonDemandéEvent) {
    this.#statut = StatutAbandon.demandé;
    this.#demande = {
      recandidature: false,
    };
  }

  private applyAbandonAccordéV1(_event: AbandonAccordéEvent) {
    this.#statut = StatutAbandon.accordé;
  }

  private applyAbandonRejetéV1(_event: AbandonRejetéEvent) {
    this.#statut = StatutAbandon.rejeté;
  }

  private applyAbandonAnnuléV1(_event: AbandonAnnuléEvent) {
    this.#statut = StatutAbandon.annulé;
  }
  private applyAbandonPasséEnInstructionV1({
    payload: { passéEnInstructionPar },
  }: AbandonPasséEnInstructionEvent) {
    this.#statut = StatutAbandon.enInstruction;
    if (this.#demande) {
      this.#demande.instruction = {
        instruitPar: Email.convertirEnValueType(passéEnInstructionPar),
      };
    }
  }
  private applyPreuveRecandidatureDemandéeV1(_event: PreuveRecandidatureDemandéeEvent) {}

  private applyPreuveRecandidatureTransmiseV1({
    payload: { preuveRecandidature },
  }: PreuveRecandidatureTransmiseEvent) {
    if (this.#demande) {
      this.#demande.preuveRecandidature =
        IdentifiantProjet.convertirEnValueType(preuveRecandidature);
    }
  }

  private applyConfirmationAbandonDemandéeV1(_: ConfirmationAbandonDemandéeEvent) {
    this.#statut = StatutAbandon.confirmationDemandée;
    if (this.#demande) {
      this.#demande.confirmation = { confirmée: false };
    }
  }

  private applyAbandonConfirméEventV1(_: AbandonConfirméEvent) {
    this.#statut = StatutAbandon.confirmé;
    if (this.#demande?.confirmation) {
      this.#demande.confirmation.confirmée = true;
    }
  }

  private applyAbandonArchivéV1(_: Lauréat.Abandon.AbandonArchivéEvent) {
    this.#statut = StatutAbandon.archivé;
  }

  private applyAbandonDésarchivéV1(_: Lauréat.Abandon.AbandonDésarchivéEvent) {
    this.#statut = this.#demande?.confirmation
      ? this.#demande.confirmation.confirmée
        ? StatutAbandon.confirmé
        : StatutAbandon.confirmationDemandée
      : this.#demande?.instruction
        ? StatutAbandon.enInstruction
        : StatutAbandon.demandé;
  }
}
