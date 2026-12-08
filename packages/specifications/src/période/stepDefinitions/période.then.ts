import { Then as Alors } from '@cucumber/cucumber';
import { assert, expect } from 'chai';
import { mediator } from 'mediateur';

import { Routes } from '@potentiel-applications/routes';
import { mapToPlainObject } from '@potentiel-domain/core';
import type { Période } from '@potentiel-domain/periode';
import {
  type Accès,
  type Candidature,
  type Document,
  IdentifiantProjet,
  type Lauréat,
  type Éliminé,
} from '@potentiel-domain/projet';
import type { ListerUtilisateursQuery } from '@potentiel-domain/utilisateur';
import { Option } from '@potentiel-libraries/monads';

import { convertReadableStreamToString, waitForExpect } from '#helpers';
import type { PotentielWorld } from '../../potentiel.world.js';

Alors(`la période devrait être consultable`, async function (this: PotentielWorld) {
  await waitForExpect(
    async () => await vérifierPériode.call(this, this.périodeWorld.identifiantPériode),
  );
});

Alors(
  `les lauréats et éliminés devraient être consultables`,
  async function (this: PotentielWorld) {
    await waitForExpect(async () => {
      await vérifierLauréats.call(this, this.périodeWorld.identifiantPériode);
      await vérifierÉliminés.call(this, this.périodeWorld.identifiantPériode);
    });
  },
);

Alors(
  'les attestations de désignation des candidatures de la période notifiée devraient être consultables',
  async function (this: PotentielWorld) {
    const { identifiantPériode } = this.périodeWorld;
    const candidatures = await mediator.send<Candidature.ListerCandidaturesQuery>({
      type: 'Candidature.Query.ListerCandidatures',
      data: {
        appelOffre: [identifiantPériode.appelOffre],
        période: identifiantPériode.période,
      },
    });

    for (const candidature of candidatures.items) {
      expect(candidature.attestation, "La candidature n'a pas d'attestation").not.to.be.undefined;
      await waitForExpect(async () => {
        if (candidature.attestation) {
          const result = await mediator.send<Document.ConsulterDocumentProjetQuery>({
            type: 'Document.Query.ConsulterDocumentProjet',
            data: {
              documentKey: candidature.attestation.formatter(),
            },
          });

          assert(Option.isSome(result), `Attestation non trouvée !`);

          expect(await convertReadableStreamToString(result.content)).to.have.length.gt(1);
          result.format.should.be.equal('application/pdf');
        }
      });
    }
  },
);

Alors(
  'les candidatures de la période importée devraient être consultables',
  async function (this: PotentielWorld) {
    for (const expected of this.périodeWorld.importerPériodeFixture.candidatsValides) {
      const actual = await mediator.send<Candidature.ConsulterCandidatureQuery>({
        type: 'Candidature.Query.ConsulterCandidature',
        data: { identifiantProjet: expected.identifiant },
      });

      assert(Option.isSome(actual), `Aucune candidature consultable pour ${expected.identifiant}`);
    }
  },
);

Alors(
  'les candidatures invalides ne devraient pas être consultables',
  async function (this: PotentielWorld) {
    for (const expected of this.périodeWorld.importerPériodeFixture.candidatsInvalides) {
      const actual = await mediator.send<Candidature.ConsulterCandidatureQuery>({
        type: 'Candidature.Query.ConsulterCandidature',
        data: { identifiantProjet: expected.identifiant },
      });

      assert(Option.isNone(actual), `Candidature consultable pour ${expected.identifiant}`);
    }
  },
);

Alors(
  'les candidatures de la période notifiée devraient être notifiées',
  async function (this: PotentielWorld) {
    const { identifiantPériode } = this.périodeWorld;
    const candidatures = await mediator.send<Candidature.ListerCandidaturesQuery>({
      type: 'Candidature.Query.ListerCandidatures',
      data: {
        appelOffre: [identifiantPériode.appelOffre],
        période: identifiantPériode.période,
      },
    });
    for (const candidature of candidatures.items) {
      expect(candidature.estNotifiée, "La candidature n'est pas notifiée").to.be.true;
    }
  },
);

Alors(`les porteurs doivent avoir accès à leur projet`, async function (this: PotentielWorld) {
  const { identifiantPériode } = this.périodeWorld;
  const candidatures = await mediator.send<Candidature.ListerCandidaturesQuery>({
    type: 'Candidature.Query.ListerCandidatures',
    data: {
      appelOffre: [identifiantPériode.appelOffre],
      période: identifiantPériode.période,
    },
  });
  await waitForExpect(async () => {
    for (const candidature of candidatures.items) {
      await mediator.send<Accès.VérifierAccèsProjetQuery>({
        type: 'System.Projet.Accès.Query.VérifierAccèsProjet',
        data: {
          identifiantProjetValue: candidature.identifiantProjet.formatter(),
          identifiantUtilisateurValue: candidature.emailContact.formatter(),
        },
      });
    }
  });
});

Alors(
  'les porteurs ont été prévenus que leurs candidatures ont été notifiées',
  async function (this: PotentielWorld) {
    const candidats = this.périodeWorld.notifierPériodeFixture.lauréats
      .concat(this.périodeWorld.notifierPériodeFixture.éliminés)
      .sort((a, b) =>
        IdentifiantProjet.bind(a).formatter().localeCompare(IdentifiantProjet.bind(b).formatter()),
      );

    await waitForExpect(async () => {
      for (const candidat of candidats) {
        const identifiantProjet = IdentifiantProjet.bind(candidat);
        this.notificationEmailWorld.vérifierNotificationEmail(
          candidat.emailContact,
          `Potentiel - Résultats pour le projet ${candidat.nomProjet} (${candidat.périodeTitle} période de l'appel d'offres ${candidat.appelOffre})`,
          {
            url: `https://potentiel.beta.gouv.fr${Routes.Projet.details(identifiantProjet.formatter())}`,
          },
        );
      }
    });
  },
);

Alors(
  'les partenaires ont été prévenus de la notification de la période',
  async function (this: PotentielWorld) {
    const { identifiantPériode } = this.périodeWorld;

    await waitForExpect(async () => {
      const partenaires = await mediator.send<ListerUtilisateursQuery>({
        type: 'Utilisateur.Query.ListerUtilisateurs',
        data: {
          roles: ['cocontractant', 'ademe', 'caisse-des-dépôts', 'cre'],
          actif: true,
        },
      });

      expect(partenaires.items).to.have.length.greaterThan(0);

      for (const { email } of partenaires.items) {
        this.notificationEmailWorld.vérifierNotificationEmail(
          email,
          `Notification de la période ${identifiantPériode.période} de l'appel d'offres ${identifiantPériode.appelOffre}`,
        );
      }
    });
  },
);

Alors(
  `l'administration a été prévenue de la notification de la période`,
  async function (this: PotentielWorld) {
    const { identifiantPériode } = this.périodeWorld;

    await waitForExpect(async () => {
      const administration = await mediator.send<ListerUtilisateursQuery>({
        type: 'Utilisateur.Query.ListerUtilisateurs',
        data: {
          roles: ['dgec-validateur', 'dgec', 'dreal'],
          actif: true,
        },
      });

      expect(administration.items).to.have.length.greaterThan(0);

      for (const { email } of administration.items) {
        this.notificationEmailWorld.vérifierNotificationEmail(
          email,
          `Notification de la période ${identifiantPériode.période} de l'appel d'offres ${identifiantPériode.appelOffre}`,
        );
      }
    });
  },
);

async function vérifierPériode(
  this: PotentielWorld,
  identifiantPériode: Période.IdentifiantPériode.ValueType,
) {
  const période = await mediator.send<Période.ConsulterPériodeQuery>({
    type: 'Période.Query.ConsulterPériode',
    data: {
      identifiantPériodeValue: identifiantPériode.formatter(),
    },
  });

  const actual = mapToPlainObject(période);
  const expected = mapToPlainObject(this.périodeWorld.mapToExpected(identifiantPériode));

  assert(Option.isSome(actual));

  if (this.périodeWorld.importerPériodeFixture.aÉtéCréé) {
    // le test ne connait pas la date d'import (définie dans la saga)
    // on vérifie donc seulement que la date existe
    expect(actual.importéeLe).not.to.be.undefined;

    // puis on vérifie le readmodel sans cette date
    delete actual.importéeLe;
  }

  actual.should.be.deep.equal(expected);
}

async function vérifierLauréats(
  this: PotentielWorld,
  identifiantPériode: Période.IdentifiantPériode.ValueType,
) {
  try {
    const période = await mediator.send<Période.ConsulterPériodeQuery>({
      type: 'Période.Query.ConsulterPériode',
      data: {
        identifiantPériodeValue: identifiantPériode.formatter(),
      },
    });

    période.should.not.be.equal(
      Option.none,
      `La période ${identifiantPériode.période} notifiée pour l'appel d'offres ${identifiantPériode.appelOffre}`,
    );

    assert(Option.isSome(période));
    assert(période.statutPériode.estNotifiée());

    const candidats = await mediator.send<Candidature.ListerCandidaturesQuery>({
      type: 'Candidature.Query.ListerCandidatures',
      data: {
        appelOffre: [identifiantPériode.appelOffre],
        période: identifiantPériode.période,
        statut: 'classé',
      },
    });

    for (const { identifiantProjet } of candidats.items) {
      const lauréat = await mediator.send<Lauréat.ConsulterLauréatQuery>({
        type: 'Lauréat.Query.ConsulterLauréat',
        data: {
          identifiantProjet: identifiantProjet.formatter(),
        },
      });

      assert(
        Option.isSome(lauréat),
        `Aucun lauréat consultable pour ${identifiantProjet.formatter()}`,
      );
    }
  } catch (error) {
    this.error = error as Error;
  }
}

async function vérifierÉliminés(
  this: PotentielWorld,
  identifiantPériode: Période.IdentifiantPériode.ValueType,
) {
  const période = await mediator.send<Période.ConsulterPériodeQuery>({
    type: 'Période.Query.ConsulterPériode',
    data: {
      identifiantPériodeValue: identifiantPériode.formatter(),
    },
  });

  période.should.not.be.equal(
    Option.none,
    `La période ${identifiantPériode.période} notifiée pour l'appel d'offres ${identifiantPériode.appelOffre}`,
  );

  assert(Option.isSome(période));
  assert(période.statutPériode.estNotifiée());

  const candidats = await mediator.send<Candidature.ListerCandidaturesQuery>({
    type: 'Candidature.Query.ListerCandidatures',
    data: {
      appelOffre: [identifiantPériode.appelOffre],
      période: identifiantPériode.période,
      statut: 'éliminé',
    },
  });

  for (const { identifiantProjet } of candidats.items) {
    const éliminé = await mediator.send<Éliminé.ConsulterÉliminéQuery>({
      type: 'Éliminé.Query.ConsulterÉliminé',
      data: {
        identifiantProjet: identifiantProjet.formatter(),
      },
    });

    assert(
      Option.isSome(éliminé),
      `Aucun éliminé consultable pour ${identifiantProjet.formatter()}`,
    );
  }
}
