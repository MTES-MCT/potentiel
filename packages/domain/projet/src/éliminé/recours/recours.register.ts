import type { GetProjetAggregateRoot } from '#projet';
import { registerAccorderRecoursCommand } from './accorder/accorderRecours.command.js';
import { registerAccorderRecoursUseCase } from './accorder/accorderRecours.usecase.js';
import { registerAnnulerRecoursCommand } from './annuler/annulerRecours.command.js';
import { registerAnnulerRecoursUseCase } from './annuler/annulerRecours.usecase.js';
import { registerArchiverRecoursCommand } from './archiver/archiverRecours.command.js';
import { registerArchiverRecoursUseCase } from './archiver/archiverRecours.usecase.js';
import { registerDésarchiverRecoursCommand } from './archiver/désarchiverRecours.command.js';
import { registerDésarchiverRecoursUseCase } from './archiver/désarchiverRecours.usecase.js';
import {
  type ConsulterDemandeRecoursDependencies,
  registerConsulterDemandeRecoursQuery,
} from './consulter/consulterDemandeRecours.query.js';
import {
  type ConsulterRecoursDependencies,
  registerConsulterRecoursQuery,
} from './consulter/consulterRecours.query.js';
import { registerDemanderRecoursCommand } from './demander/demanderRecours.command.js';
import { registerDemanderRecoursUseCase } from './demander/demanderRecours.usecase.js';
import { registerPasserRecoursEnInstructionCommand } from './instruire/passerRecoursEnInstruction.command.js';
import { registerPasserRecoursEnInstructionUseCase } from './instruire/passerRecoursEnInstruction.usecase.js';
import {
  type ListerDemandeRecoursDependencies,
  registerListerDemandeRecoursQuery,
} from './lister/listerDemandeRecours.query.js';
import {
  type ListerHistoriqueRecoursProjetDependencies,
  registerListerHistoriqueRecoursProjetQuery,
} from './listerHistorique/listerHistoriqueRecoursProjet.query.js';
import { registerRejeterRecoursCommand } from './rejeter/rejeterRecours.command.js';
import { registerRejeterRecoursUseCase } from './rejeter/rejeterRecours.usecase.js';

export type RecoursQueryDependencies = ConsulterDemandeRecoursDependencies &
  ConsulterRecoursDependencies &
  ListerDemandeRecoursDependencies &
  ListerHistoriqueRecoursProjetDependencies;

export type RecoursCommandDependencies = {
  getProjetAggregateRoot: GetProjetAggregateRoot;
};

export const registerRecoursUseCases = ({ getProjetAggregateRoot }: RecoursCommandDependencies) => {
  registerArchiverRecoursCommand(getProjetAggregateRoot);
  registerDésarchiverRecoursCommand(getProjetAggregateRoot);
  registerDemanderRecoursCommand(getProjetAggregateRoot);
  registerAccorderRecoursCommand(getProjetAggregateRoot);
  registerRejeterRecoursCommand(getProjetAggregateRoot);
  registerAnnulerRecoursCommand(getProjetAggregateRoot);
  registerPasserRecoursEnInstructionCommand(getProjetAggregateRoot);

  registerDemanderRecoursUseCase();
  registerAccorderRecoursUseCase();
  registerRejeterRecoursUseCase();
  registerAnnulerRecoursUseCase();
  registerPasserRecoursEnInstructionUseCase();
  registerArchiverRecoursUseCase();
  registerDésarchiverRecoursUseCase();
};

export const registerRecoursQueries = (dependencies: RecoursQueryDependencies) => {
  registerConsulterDemandeRecoursQuery(dependencies);
  registerConsulterRecoursQuery(dependencies);
  registerListerDemandeRecoursQuery(dependencies);
  registerListerHistoriqueRecoursProjetQuery(dependencies);
};
