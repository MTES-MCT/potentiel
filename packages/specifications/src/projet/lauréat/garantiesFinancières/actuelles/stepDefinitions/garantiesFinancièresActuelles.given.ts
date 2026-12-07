import { type DataTable, Given as EtantDonné } from '@cucumber/cucumber';
import { mediator } from 'mediateur';

import type { IdentifiantProjet, Lauréat } from '@potentiel-domain/projet';
import type { Iso8601DateTime } from '@potentiel-libraries/iso8601-datetime';

import { convertFixtureFileToReadableStream } from '../../../../../helpers/convertFixtureFileToReadable.js';
import type { PotentielWorld } from '../../../../../potentiel.world.js';
import type { EnregistrerGarantiesFinancières } from '../fixtures/enregistrerGarantiesFinancières.fixture.js';
import type { ModifierGarantiesFinancières } from '../fixtures/modifierGarantiesFinancières.fixture.js';

EtantDonné(
  'des garanties financières actuelles pour le projet lauréat avec :',
  async function (this: PotentielWorld, dataTable: DataTable) {
    const exemple = dataTable.rowsHash();
    await enregistrerOuModifierSiExistantes.call(
      this,
      this.lauréatWorld.identifiantProjet,
      this.lauréatWorld.garantiesFinancièresWorld.actuelles.enregistrer.mapExempleToFixtureValues(
        exemple,
      ),
    );
  },
);

EtantDonné(
  'des garanties financières actuelles pour le projet lauréat',
  async function (this: PotentielWorld) {
    await enregistrerOuModifierSiExistantes.call(this, this.lauréatWorld.identifiantProjet, {});
  },
);

EtantDonné(
  'des garanties financières actuelles échues le {string} pour le projet lauréat',
  async function (this: PotentielWorld, dateÉchéance: string) {
    const { identifiantProjet } = this.lauréatWorld;
    const garantiesFinancières = {
      type: 'avec-date-échéance' as const,
      dateÉchéance: new Date(dateÉchéance).toISOString() as Iso8601DateTime,
    };

    await enregistrerOuModifierSiExistantes.call(this, identifiantProjet, garantiesFinancières);
  },
);

EtantDonné(
  'une exemption de garanties financières pour le projet lauréat',
  async function (this: PotentielWorld) {
    await enregistrerGarantiesFinancièresActuelles.call(this, this.lauréatWorld.identifiantProjet, {
      type: 'exemption',
    });
  },
);

EtantDonné(
  'des garanties financières déposées avec la candidature',
  async function (this: PotentielWorld) {
    this.lauréatWorld.garantiesFinancièresWorld.actuelles.importer.créer({
      type: this.candidatureWorld.importerCandidature.dépôtValue.typeGarantiesFinancières,
      dateÉchéance: this.candidatureWorld.importerCandidature.dépôtValue.dateÉchéanceGf,
    });
  },
);

export async function enregistrerAttestation(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  props: Partial<EnregistrerGarantiesFinancières>,
) {
  const typeGFExistant = this.lauréatWorld.garantiesFinancièresWorld
    .mapToExpected()
    .garantiesFinancières?.type.formatter();

  const { dateConstitution, attestation, enregistréLe, enregistréPar } =
    this.lauréatWorld.garantiesFinancièresWorld.actuelles.enregistrerAttestation.créer({
      enregistréPar: this.utilisateurWorld.porteurFixture.email,
      ...(typeGFExistant && { type: typeGFExistant }),
      ...props,
    });

  await mediator.send<Lauréat.GarantiesFinancières.EnregistrerAttestationGarantiesFinancièresUseCase>(
    {
      type: 'Lauréat.GarantiesFinancières.UseCase.EnregistrerAttestation',
      data: {
        identifiantProjetValue: identifiantProjet.formatter(),
        enregistréLeValue: enregistréLe,
        enregistréParValue: enregistréPar,
        dateConstitutionValue: dateConstitution,
        attestationValue: convertFixtureFileToReadableStream(attestation),
      },
    },
  );
}

export async function enregistrerGarantiesFinancièresActuelles(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  props: Partial<EnregistrerGarantiesFinancières>,
) {
  const { dateÉchéance, type, dateConstitution, attestation, enregistréLe, enregistréPar } =
    this.lauréatWorld.garantiesFinancièresWorld.actuelles.enregistrer.créer({
      enregistréPar: this.utilisateurWorld.porteurFixture.email,
      ...props,
    });

  await mediator.send<Lauréat.GarantiesFinancières.EnregistrerGarantiesFinancièresUseCase>({
    type: 'Lauréat.GarantiesFinancières.UseCase.EnregistrerGarantiesFinancières',
    data: {
      typeValue: type,
      dateÉchéanceValue: dateÉchéance,
      identifiantProjetValue: identifiantProjet.formatter(),
      enregistréLeValue: enregistréLe,
      enregistréParValue: enregistréPar,
      dateConstitutionValue: dateConstitution,
      attestationValue: convertFixtureFileToReadableStream(attestation),
    },
  });
}

export async function modifierGarantiesFinancièresActuelles(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  props: Partial<ModifierGarantiesFinancières>,
) {
  const {
    type,
    dateÉchéance,
    dateConstitution,
    attestation,
    enregistréLe,
    enregistréPar,
    estUnNouveauDocument,
  } = this.lauréatWorld.garantiesFinancièresWorld.actuelles.modifier.créer({
    enregistréPar: this.utilisateurWorld.dgecFixture.email,
    ...props,
  });

  await mediator.send<Lauréat.GarantiesFinancières.ModifierGarantiesFinancièresUseCase>({
    type: 'Lauréat.GarantiesFinancières.UseCase.ModifierGarantiesFinancières',
    data: {
      typeValue: type,
      dateÉchéanceValue: dateÉchéance,
      identifiantProjetValue: identifiantProjet.formatter(),
      modifiéLeValue: enregistréLe,
      modifiéParValue: enregistréPar,
      dateConstitutionValue: dateConstitution,
      attestationValue: convertFixtureFileToReadableStream(attestation),
      estUnNouveauDocumentValue: estUnNouveauDocument,
    },
  });
}

async function enregistrerOuModifierSiExistantes(
  this: PotentielWorld,
  identifiantProjet: IdentifiantProjet.ValueType,
  garantiesFinancières: Partial<EnregistrerGarantiesFinancières>,
) {
  try {
    await enregistrerGarantiesFinancièresActuelles.call(
      this,
      identifiantProjet,
      garantiesFinancières,
    );
  } catch (e) {
    if (
      e instanceof Error &&
      e.message === 'Il y a déjà des garanties financières pour ce projet'
    ) {
      await modifierGarantiesFinancièresActuelles.call(
        this,
        identifiantProjet,
        garantiesFinancières,
      );
    } else {
      throw e;
    }
  }
}
