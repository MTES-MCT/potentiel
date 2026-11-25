import { InvalidOperationError } from '@potentiel-domain/core';
import type { Période } from '@potentiel-domain/periode';
import { IdentifiantProjet } from '@potentiel-domain/projet';
import {
  getDémarcheAvecDossiers,
  getDémarcheIdParDossier,
} from '@potentiel-infrastructure/dn-api-client';
import { Option } from '@potentiel-libraries/monads';

import { loadAppelOffreAggregateAdapter } from '../appel-offre/loadAppelOffreAggregate.adapter.js';

export const récupérerCandidaturesÀImporterAdapter: Période.RécupérerCandidaturesÀImporterPort =
  async (instruction) => {
    const {
      appelOffre,
      période,
      numéroCRE: numéroDossierDN,
    } = IdentifiantProjet.convertirEnValueType(instruction[0].identifiantProjet);

    const appelOffres = await loadAppelOffreAggregateAdapter(appelOffre);

    if (Option.isNone(appelOffres)) {
      throw new Error("Appel d'offre introuvable");
    }
    const détailPériode = appelOffres.periodes.find((p) => p.id === période);

    if (!détailPériode) {
      throw new Error('Période introuvable');
    }

    if (détailPériode.typeImport !== 'démarche-numérique') {
      throw new Error("Cette période n'est pas concernée par un import via Démarche Numérique");
    }

    const démarcheId = await getDémarcheIdParDossier(Number(numéroDossierDN));

    if (Option.isNone(démarcheId)) {
      throw new InvalidOperationError(
        `La démarche associée au dossier ${numéroDossierDN} est introuvable`,
      );
    }

    const dossiers = await getDémarcheAvecDossiers(démarcheId);

    if (Option.isNone(dossiers)) {
      throw new InvalidOperationError(`Impossible de récupérer les dossiers de la démarche`);
    }

    return { démarcheId: démarcheId.toString(), dossiers };
  };
