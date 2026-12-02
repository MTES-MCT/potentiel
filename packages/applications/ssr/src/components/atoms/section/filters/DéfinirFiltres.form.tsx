'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import Tag from '@codegouvfr/react-dsfr/Tag';
import Tooltip from '@codegouvfr/react-dsfr/Tooltip';
import { type FC, useState } from 'react';

import { AppelOffre } from '@potentiel-domain/appel-offre';
import type { UserFiltersType } from '@potentiel-domain/utilisateur';

import { ModalWithForm } from '@/components/molecules/ModalWithForm';
import { MultipleSelect } from '@/components/molecules/MultipleSelect';
import type { formAction } from '@/utils/formAction';
import { Form } from '../../form/Form';
import { définirFiltresAction } from './définirFiltres.action';
import { filtersList } from './filtersList';
import { getFilterLabel } from './getfilterLabel';

export type DéfinirFiltresFormProps = {
  userFilters: UserFiltersType;
};

export const DéfinirFiltresForm: FC<DéfinirFiltresFormProps> = ({ userFilters }) => {
  const [isOpen, setIsOpen] = useState(false);

  const [filters, setFilters] = useState<UserFiltersType>(
    userFilters ?? {
      technologie: AppelOffre.technologies.map((t) => t),
      cycle: AppelOffre.cycles.map((t) => t),
    },
  );

  return (
    <>
      <Button
        iconId="ri-equalizer-3-fill"
        priority="tertiary no outline"
        title="Définir mes filtres"
        onClick={() => setIsOpen(true)}
        size="small"
      />
      {userFilters && <TagsList userFilters={userFilters} action={définirFiltresAction} />}
      <ModalWithForm
        id="définir-filtres-form"
        title=""
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        form={{
          omitMandatoryFieldsLegend: true,
          heading: (
            <div className="flex flex-row gap-4">
              <span>Définir mes filtres</span>
              <FiltresTooltip />
            </div>
          ),
          submitLabel: 'Confirmer',
          action: définirFiltresAction,
          children: (
            <div className="flex flex-col gap-2">
              {filtersList.map(({ label, options, inputName }) => (
                <MultipleSelect
                  key={`filter-${label}`}
                  noSearch
                  label={label}
                  options={options}
                  disabled={false}
                  selected={filters[inputName]}
                  onChange={(value) =>
                    setFilters((f) => ({
                      ...f,
                      [inputName]: value,
                    }))
                  }
                  formName={inputName}
                />
              ))}
            </div>
          ),
        }}
      />
    </>
  );
};

const FiltresTooltip = () => (
  <Tooltip
    kind="hover"
    title="Les filtres seront appliqués sur votre tableau de bord ainsi que les différentes listes de démarches ou de modifications."
  />
);

const removeFilter = (filters: UserFiltersType, key: string, value: string): UserFiltersType => ({
  ...filters,
  [key]: (filters[key as keyof UserFiltersType] ?? []).filter((v) => v !== value),
});

const TagsList = ({
  userFilters,
  action,
}: {
  userFilters: UserFiltersType;
  action: ReturnType<typeof formAction>;
}) => {
  return (
    <ul className="flex flex-row flex-wrap gap-1">
      {Object.entries(userFilters).map(([key, values]) =>
        values.map((value) => {
          const remaining = removeFilter(userFilters, key, value);

          return (
            <li key={`tagFilter-${key}-${value}`}>
              <Form action={action} omitMandatoryFieldsLegend>
                {Object.entries(remaining).map(([k, vs]) =>
                  vs.map((v) => <input key={`${k}-${v}`} type="hidden" name={k} value={v} />),
                )}
                <Tag
                  dismissible
                  nativeButtonProps={{
                    type: 'submit',
                    name: key,
                    value: value,
                  }}
                >
                  {key} : {getFilterLabel(value)}
                </Tag>
              </Form>
            </li>
          );
        }),
      )}
    </ul>
  );
};
