import type { RécupererGRDParVillePort } from '@potentiel-domain/projet';

import type { SubscriberSetup } from '../createSubscriptionSetup.js';

export type SetupProjetDependencies = {
  récupérerGRDParVille: RécupererGRDParVillePort;
};

export type SetupProjet = (dependencies: SetupProjetDependencies) => SubscriberSetup;
