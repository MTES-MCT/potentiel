'use client';

import Button from '@codegouvfr/react-dsfr/Button';
import Tag from '@codegouvfr/react-dsfr/Tag';
import Tooltip from '@codegouvfr/react-dsfr/Tooltip';
import { type Dispatch, type FC, type SetStateAction, useState } from 'react';

import { AppelOffre } from '@potentiel-domain/appel-offre';
import type { UserFiltersType } from '@potentiel-domain/utilisateur';

import { TruncatedText } from '@/components/molecules/filters/FiltersTagList';
import { ModalWithForm } from '@/components/molecules/ModalWithForm';
import { MultipleSelect } from '@/components/molecules/MultipleSelect';
import { définirFiltresAction } from './définirFiltres.action';
import { getFiltersList } from './filtersList';
import { getFilterLabel } from './getFilterLabel';

export type DéfinirFiltresFormProps = {
  userFilters: UserFiltersType;
  appelOffres: Array<string>;
};

export const DéfinirFiltresForm: FC<DéfinirFiltresFormProps> = ({ userFilters, appelOffres }) => {
  const [isOpen, setIsOpen] = useState(false);

  const [filters, setFilters] = useState<UserFiltersType>(
    userFilters ?? {
      technologie: AppelOffre.technologies.map((t) => t),
      appelOffre: appelOffres,
    },
  );

  return (
    <div className="flex md:flex-row flex-col items-center">
      <Button
        iconId="ri-equalizer-3-fill"
        priority="tertiary no outline"
        title="Définir mes filtres"
        onClick={() => setIsOpen(true)}
        size="small"
      />
      {userFilters && <TagsList userFilters={userFilters} setModalOpen={setIsOpen} />}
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
              {getFiltersList({ appelOffres }).map(
                ({ label, options, searchParamKey, multiple }) => (
                  <MultipleSelect
                    key={`filter-${label}`}
                    label={label}
                    options={options}
                    disabled={false}
                    selected={filters[searchParamKey]}
                    search={typeof multiple === 'boolean' ? undefined : multiple?.search}
                    selectAll={typeof multiple === 'boolean' ? undefined : multiple?.selectAll}
                    inModal={searchParamKey === 'appelOffre' ? true : undefined}
                    onChange={(value) =>
                      setFilters((f) => ({
                        ...f,
                        [searchParamKey]: value,
                      }))
                    }
                    formName={searchParamKey}
                  />
                ),
              )}
            </div>
          ),
        }}
      />
    </div>
  );
};

const FiltresTooltip = () => (
  <Tooltip
    kind="hover"
    title="Les filtres seront appliqués sur votre tableau de bord ainsi que les différentes listes de démarches ou de modifications."
  />
);

const TagsList = ({
  userFilters,
  setModalOpen,
}: {
  userFilters: UserFiltersType;
  setModalOpen: Dispatch<SetStateAction<boolean>>;
}) => {
  return (
    <ul className="flex flex-row flex-wrap text-wrap gap-1">
      {Object.entries(userFilters).map(([key, values]) =>
        values.length ? (
          <li key={`tagFilter-${key}`}>
            <Tag
              nativeButtonProps={{
                onClick: () => setModalOpen(true),
              }}
            >
              {key} :{' '}
              <TruncatedText
                maxLength={40}
                text={values.map((v) => getFilterLabel(v)).join(', ')}
              />
            </Tag>
          </li>
        ) : null,
      )}
    </ul>
  );
};
