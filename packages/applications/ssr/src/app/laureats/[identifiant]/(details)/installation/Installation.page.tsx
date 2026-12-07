import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { SectionPage } from '@/components/atoms/section/SectionPage';
import { AutorisationSection } from './(sections)/Autorisation.section';
import { DispositifDeStockageSection } from './(sections)/DispositifDeStockage.section';
import { InstallateurSection } from './(sections)/Installateur.section';
import { NatureDeLExploitationSection } from './(sections)/NatureDeLExploitation.section';
import { TechnologieSection } from './(sections)/Technologie.section';
import { TypologieInstallationSection } from './(sections)/TypologieInstallation.section';

type Props = { identifiantProjet: IdentifiantProjet.RawType };

export const InstallationPage = ({ identifiantProjet }: Props) => (
  <SectionPage title="Installation">
    <div className="flex flex-col md:flex-row gap-4">
      <div className="flex flex-1 flex-col gap-4">
        <TechnologieSection identifiantProjet={identifiantProjet} />
        <TypologieInstallationSection identifiantProjet={identifiantProjet} />
        <InstallateurSection identifiantProjet={identifiantProjet} />
      </div>
      <div className="flex flex-1 flex-col gap-4">
        <AutorisationSection identifiantProjet={identifiantProjet} />
        <DispositifDeStockageSection identifiantProjet={identifiantProjet} />
        <NatureDeLExploitationSection identifiantProjet={identifiantProjet} />
      </div>
    </div>
  </SectionPage>
);
