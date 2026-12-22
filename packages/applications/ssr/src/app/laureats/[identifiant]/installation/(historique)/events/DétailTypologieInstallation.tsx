import type { Candidature } from '@potentiel-domain/projet';

import { getTypologieInstallationLabel } from '@/app/_helpers';

type DétailTypologieInstallationProps = {
  typologieInstallation: Candidature.TypologieInstallation.RawType[];
};
export const DétailTypologieInstallation = ({
  typologieInstallation,
}: DétailTypologieInstallationProps) => (
  <>
    {typologieInstallation.length > 0 ? (
      <ul className="flex flex-col gap-2">
        {typologieInstallation.map((t, i) => (
          <div key={`${t.typologie}-${i.toString()}`}>
            <div>
              Installation : <span>{getTypologieInstallationLabel(t.typologie)}</span>
            </div>
            {t.détails && <div className="italic">Éléments sous l'installation : {t.détails}</div>}
          </div>
        ))}
      </ul>
    ) : (
      <span>Typologie du projet non renseignée</span>
    )}
  </>
);
