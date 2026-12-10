import Tooltip from '@codegouvfr/react-dsfr/Tooltip';

import type { IdentifiantProjet } from '@potentiel-domain/projet';

import { getCahierDesCharges, getLauréatInfos, getTechnologieTypeLabel } from '@/app/_helpers';
import { Icon } from '@/components/atoms/Icon';
import { Section } from '@/components/atoms/section/Section';
import { SectionWithErrorHandling } from '@/components/atoms/section/SectionWithErrorHandling';
import { withUtilisateur } from '@/utils/withUtilisateur';

type TechnologieSectionProps = {
  identifiantProjet: IdentifiantProjet.RawType;
};

const sectionTitle = 'Technologie';

export const TechnologieSection = ({
  identifiantProjet: identifiantProjetValue,
}: TechnologieSectionProps) =>
  SectionWithErrorHandling(
    withUtilisateur(async () => {
      const lauréat = await getLauréatInfos(identifiantProjetValue);
      const cdc = await getCahierDesCharges(identifiantProjetValue);

      return (
        <Section title={sectionTitle}>
          <div className="flex flex-row gap-2">
            <span>{getTechnologieTypeLabel(lauréat.technologie.type)}</span>
            <Tooltip
              title={
                cdc.appelOffre.multiplesTechnologies
                  ? 'Précisé à la candidature'
                  : "Tous les projets de cet appel d'offres utilisent la même technologie"
              }
            >
              <Icon id="ri-information-line" size="sm" />
            </Tooltip>
          </div>
        </Section>
      );
    }),
    sectionTitle,
  );
