'use client';

import { Spinner } from '@/components/atoms/Spinner';

export const ImportEnCours = () => {
  return (
    <div className="flex items-center gap-3 rounded-md bg-blue-50 p-4">
      <Spinner size="medium" />
      <div>
        <p className="font-semibold">Import des projets en cours</p>
        <p className="text-sm text-gray-600">
          Cette page sera actualisée automatiquement lorsque l'import sera terminé.
        </p>
      </div>
    </div>
  );
};
