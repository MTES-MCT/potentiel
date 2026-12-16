'use server';

import { mediator } from 'mediateur';
import * as zod from 'zod';

import { Routes } from '@potentiel-applications/routes';
import type { Éliminé } from '@potentiel-domain/projet';
import { AccèsFonctionnalitéRefuséError } from '@potentiel-domain/utilisateur';

import { type FormAction, type FormState, formAction } from '@/utils/formAction';
import { withUtilisateur } from '@/utils/withUtilisateur';

const schema = zod.object({
  identifiantProjet: zod.string().min(1),
  demandéLe: zod.string().min(1),
  action: zod.enum(['archiver', 'désarchiver']),
});

const action: FormAction<FormState, typeof schema> = async (_, data) =>
  withUtilisateur(async (utilisateur) => {
    const permission = data.action === 'archiver' ? 'recours.archiver' : 'recours.désarchiver';
    if (!utilisateur.rôle.aLaPermission(permission)) {
      throw new AccèsFonctionnalitéRefuséError(permission, utilisateur.rôle.nom);
    }

    if (data.action === 'archiver') {
      await mediator.send<Éliminé.Recours.ArchiverRecoursUseCase>({
        type: 'Éliminé.Recours.UseCase.ArchiverRecours',
        data: {
          identifiantProjetValue: data.identifiantProjet,
          identifiantUtilisateurValue: utilisateur.identifiantUtilisateur.formatter(),
          dateArchivageValue: new Date().toISOString(),
        },
      });
    } else {
      await mediator.send<Éliminé.Recours.DésarchiverRecoursUseCase>({
        type: 'Éliminé.Recours.UseCase.DésarchiverRecours',
        data: {
          identifiantProjetValue: data.identifiantProjet,
          identifiantUtilisateurValue: utilisateur.identifiantUtilisateur.formatter(),
          dateDésarchivageValue: new Date().toISOString(),
        },
      });
    }

    return {
      status: 'success',
      redirection: { url: Routes.Recours.détail(data.identifiantProjet, data.demandéLe) },
    };
  });

export const archivageRecoursAction = formAction(action, schema);
