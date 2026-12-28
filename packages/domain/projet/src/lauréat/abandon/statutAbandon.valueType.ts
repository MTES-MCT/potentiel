import {
  InvalidOperationError,
  type PlainType,
  type ReadonlyValueType,
} from '@potentiel-domain/core';

import { AbandonArchivéError, AucunAbandonEnCours } from './abandon.error.js';

export const statuts = [
  'accordé',
  'archivé',
  'annulé',
  'confirmation-demandée',
  'confirmé',
  'demandé',
  'rejeté',
  'en-instruction',
  'inconnu',
] as const;

export type RawType = (typeof statuts)[number];

export const statutsEnCours: Array<RawType> = [
  'confirmation-demandée',
  'confirmé',
  'demandé',
  'en-instruction',
];

export type ValueType<Type extends RawType = RawType> = ReadonlyValueType<{
  statut: Type;
  formatter: () => Type;
  estAccordé: () => boolean;
  estArchivé: () => boolean;
  estRejeté: () => boolean;
  estEnAttenteConfirmation: () => boolean;
  estConfirmé: () => boolean;
  estEnCours: () => boolean;
  estAnnulé: () => boolean;
  estDemandé: () => boolean;
  estEnInstruction: () => boolean;
  estConfirmationDemandée: () => boolean;
  vérifierQueLeChangementDeStatutEstPossibleEn: (nouveauStatut: ValueType) => void;
}>;

export const bind = <Type extends RawType = RawType>({
  statut,
}: PlainType<ValueType>): ValueType<Type> => {
  estValide(statut);
  return {
    get statut() {
      return statut as Type;
    },
    formatter() {
      return this.statut;
    },
    estAccordé() {
      return this.statut === 'accordé';
    },
    estArchivé() {
      return this.statut === 'archivé';
    },
    estEnCours() {
      return statutsEnCours.includes(statut);
    },
    estRejeté() {
      return this.statut === 'rejeté';
    },
    estEnAttenteConfirmation() {
      return this.statut === 'confirmation-demandée';
    },
    estConfirmé() {
      return this.statut === 'confirmé';
    },
    estAnnulé() {
      return this.statut === 'annulé';
    },
    estDemandé() {
      return this.statut === 'demandé';
    },
    estConfirmationDemandée() {
      return this.statut === 'confirmation-demandée';
    },
    estEnInstruction() {
      return this.statut === 'en-instruction';
    },
    estÉgaleÀ(valueType) {
      return this.statut === valueType.statut;
    },
    vérifierQueLeChangementDeStatutEstPossibleEn(nouveauStatut: ValueType) {
      if (this.statut === 'inconnu' && !nouveauStatut.estDemandé()) {
        throw new AucunAbandonEnCours();
      }
      if (nouveauStatut.estArchivé()) {
        if (this.estArchivé()) {
          throw new AbandonDéjàArchivéError();
        }
        if (!this.estEnCours()) {
          throw new AbandonNonArchivableError();
        }
        return;
      }
      if (this.estArchivé() && !nouveauStatut.estDemandé()) {
        if (nouveauStatut.estConfirmé()) {
          throw new AbandonArchivéError();
        }
        throw new AbandonDéjàArchivéError();
      }
      if (nouveauStatut.estAccordé()) {
        if (this.estAnnulé()) {
          throw new AbandonDéjàAnnuléError();
        }

        if (this.estAccordé()) {
          throw new AbandonDéjàAccordéError();
        }

        if (this.estRejeté()) {
          throw new AbandonDéjàRejetéError();
        }
      } else if (nouveauStatut.estAnnulé()) {
        if (this.estAnnulé()) {
          throw new AbandonDéjàAnnuléError();
        }
        if (this.estAccordé()) {
          throw new AbandonDéjàAccordéError();
        }
        if (this.estRejeté()) {
          throw new AbandonDéjàRejetéError();
        }
        if (this.estConfirmé()) {
          throw new AbandonDéjàConfirméError();
        }
      } else if (nouveauStatut.estConfirmé()) {
        if (this.estAnnulé()) {
          throw new AbandonDéjàAnnuléError();
        }

        if (this.estAccordé()) {
          throw new AbandonDéjàAccordéError();
        }

        if (this.estRejeté()) {
          throw new AbandonDéjàRejetéError();
        }

        if (this.estConfirmé()) {
          throw new AbandonDéjàConfirméError();
        }
        if (!this.estEnAttenteConfirmation()) {
          throw new AucuneDemandeConfirmationAbandonError();
        }
      } else if (nouveauStatut.estDemandé()) {
        if (this.estAccordé()) {
          throw new AbandonDéjàAccordéError();
        }

        if (this.estEnCours()) {
          throw new AbandonEnCoursErreur();
        }
      } else if (nouveauStatut.estConfirmationDemandée()) {
        if (this.estAnnulé()) {
          throw new AbandonDéjàAnnuléError();
        }

        if (this.estAccordé()) {
          throw new AbandonDéjàAccordéError();
        }

        if (this.estRejeté()) {
          throw new AbandonDéjàRejetéError();
        }

        if (this.estEnAttenteConfirmation()) {
          throw new ConfirmationAbandonDéjàDemandéError();
        }

        if (this.estConfirmé()) {
          throw new AbandonDéjàConfirméError();
        }
      } else if (nouveauStatut.estEnInstruction()) {
        if (this.estAnnulé()) {
          throw new AbandonDéjàAnnuléError();
        }

        if (this.estAccordé()) {
          throw new AbandonDéjàAccordéError();
        }

        if (this.estRejeté()) {
          throw new AbandonDéjàRejetéError();
        }
        if (this.estConfirmationDemandée()) {
          throw new DemandeConfirmationAbandonEnCoursInstructionError();
        }
        if (this.estConfirmé()) {
          throw new AbandonConfirméInstructionError();
        }
      } else if (nouveauStatut.estRejeté()) {
        if (this.estAnnulé()) {
          throw new AbandonDéjàAnnuléError();
        }

        if (this.estAccordé()) {
          throw new AbandonDéjàAccordéError();
        }

        if (this.estRejeté()) {
          throw new AbandonDéjàRejetéError();
        }
      }
    },
  };
};

export const convertirEnValueType = <Type extends RawType = RawType>(statut: string) => {
  estValide(statut);
  return bind<Type>({ statut });
};

function estValide(value: string): asserts value is RawType {
  const isValid = statuts.includes(value as RawType);

  if (!isValid) {
    throw new StatutAbandonInvalideError(value);
  }
}

export const accordé = convertirEnValueType<'accordé'>('accordé');
export const archivé = convertirEnValueType<'archivé'>('archivé');
export const annulé = convertirEnValueType<'annulé'>('annulé');
export const confirmationDemandée =
  convertirEnValueType<'confirmation-demandée'>('confirmation-demandée');
export const confirmé = convertirEnValueType<'confirmé'>('confirmé');
export const demandé = convertirEnValueType<'demandé'>('demandé');
export const rejeté = convertirEnValueType<'rejeté'>('rejeté');
export const enInstruction = convertirEnValueType<'en-instruction'>('en-instruction');
export const inconnu = convertirEnValueType<'inconnu'>('inconnu');

class StatutAbandonInvalideError extends InvalidOperationError {
  constructor(value: string) {
    super(`Le statut ne correspond à aucune valeur connue`, {
      value,
    });
  }
}

class AbandonDéjàAccordéError extends InvalidOperationError {
  constructor() {
    super(`La demande d'abandon a déjà été accordée`);
  }
}

class AbandonDéjàAnnuléError extends InvalidOperationError {
  constructor() {
    super(`La demande d'abandon a déjà été annulée`);
  }
}

class AbandonDéjàRejetéError extends InvalidOperationError {
  constructor() {
    super(`La demande d'abandon a déjà été rejetée`);
  }
}

class AbandonEnCoursErreur extends InvalidOperationError {
  constructor() {
    super(`Une demande d'abandon est déjà en cours`);
  }
}

class AbandonDéjàConfirméError extends InvalidOperationError {
  constructor() {
    super(`La demande d'abandon a déjà été confirmée`);
  }
}

class ConfirmationAbandonDéjàDemandéError extends InvalidOperationError {
  constructor() {
    super(`La demande d'abandon est déjà en attente de confirmation`);
  }
}

class AucuneDemandeConfirmationAbandonError extends InvalidOperationError {
  constructor() {
    super(`Il n'y a aucune confirmation de demande d'abandon en attente`);
  }
}

class DemandeConfirmationAbandonEnCoursInstructionError extends InvalidOperationError {
  constructor() {
    super(
      `La demande d'abandon ne peut être passée "en instruction" car une confirmation a déjà été demandée`,
    );
  }
}

class AbandonConfirméInstructionError extends InvalidOperationError {
  constructor() {
    super(
      `La demande d'abandon est déjà confirmée et ne peut donc pas être passée "en instruction"`,
    );
  }
}

class AbandonDéjàArchivéError extends InvalidOperationError {
  constructor() {
    super("La demande d'abandon est déjà archivée");
  }
}

class AbandonNonArchivableError extends InvalidOperationError {
  constructor() {
    super("La demande d'abandon ne peut pas être archivée");
  }
}
