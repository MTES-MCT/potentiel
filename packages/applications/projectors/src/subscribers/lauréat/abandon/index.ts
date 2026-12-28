import { type Message, type MessageHandler, mediator } from 'mediateur';
import { match } from 'ts-pattern';

import type { Lauréat } from '@potentiel-domain/projet';
import type { RebuildTriggered } from '@potentiel-infrastructure/pg-event-sourcing';

import { abandonAccordéProjector } from './abandonAccordé.projector.js';
import { abandonAnnuléProjector } from './abandonAnnulé.projector.js';
import { abandonArchivéProjector } from './abandonArchivé.projector.js';
import { abandonConfirméProjector } from './abandonConfirmé.projector.js';
import { abandonDemandéProjector } from './abandonDemandé.projector.js';
import { abandonDésarchivéProjector } from './abandonDésarchivé.projector.js';
import { abandonPasséEnInstructionProjector } from './abandonPasséEnInstruction.projector.js';
import { abandonRebuildTriggered } from './abandonRebuildTriggered.projector.js';
import { abandonRejetéProjector } from './abandonRejeté.projector.js';
import { confirmationAbandonDemandéeProjector } from './confirmationAbandonDemandée.projector.js';
import { preuveCandidatureDemandéeProjector } from './preuveCandidatureDemandée.projector.js';
import { preuveCandidatureTransmiseProjector } from './preuveRecandidatureTransmise.projector.js';

export type SubscriptionEvent = Lauréat.Abandon.AbandonEvent | RebuildTriggered;

export type Execute = Message<'System.Projector.Lauréat.Abandon', SubscriptionEvent>;

export const register = () => {
  const handler: MessageHandler<Execute> = (event) =>
    match(event)
      .with({ type: 'RebuildTriggered' }, abandonRebuildTriggered)
      .with({ type: 'AbandonDemandé-V1' }, abandonDemandéProjector)
      .with({ type: 'AbandonDemandé-V2' }, abandonDemandéProjector)
      .with({ type: 'AbandonAccordé-V1' }, abandonAccordéProjector)
      .with({ type: 'AbandonRejeté-V1' }, abandonRejetéProjector)
      .with({ type: 'AbandonAnnulé-V1' }, abandonAnnuléProjector)
      .with({ type: 'AbandonArchivé-V1' }, abandonArchivéProjector)
      .with({ type: 'AbandonDésarchivé-V1' }, abandonDésarchivéProjector)
      .with({ type: 'AbandonConfirmé-V1' }, abandonConfirméProjector)
      .with({ type: 'AbandonPasséEnInstruction-V1' }, abandonPasséEnInstructionProjector)
      .with({ type: 'ConfirmationAbandonDemandée-V1' }, confirmationAbandonDemandéeProjector)
      .with({ type: 'PreuveRecandidatureDemandée-V1' }, preuveCandidatureDemandéeProjector)
      .with({ type: 'PreuveRecandidatureTransmise-V1' }, preuveCandidatureTransmiseProjector)
      .exhaustive();

  mediator.register('System.Projector.Lauréat.Abandon', handler);
};
