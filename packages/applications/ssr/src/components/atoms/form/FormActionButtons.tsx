'use client';

import { fr } from '@codegouvfr/react-dsfr';
import Button from '@codegouvfr/react-dsfr/Button';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';

import { SubmitButton } from './SubmitButton';

export type FormActionButtonsProps = {
  submitDisabled?: boolean;
  submitLabel: string;
  secondaryAction?:
    | {
        type: 'cancel';
        onClick: () => void;
      }
    | {
        type: 'back';
      };
  className?: string;
};

export const FormActionButtons = ({
  secondaryAction,
  submitLabel,
  submitDisabled,
  className,
}: FormActionButtonsProps) => {
  const router = useRouter();

  return (
    <div
      className={clsx(
        fr.cx('fr-btns-group', 'fr-btns-group--inline-md', 'fr-btns-group--icon-left'),
        // btns-group default margin doesn't render well on modals, use a gap for small screens
        '[&>.fr-btn]:mb-0 gap-4 md:gap-0',
        className,
      )}
    >
      {secondaryAction ? (
        secondaryAction.type === 'back' ? (
          <Button
            type="button"
            onClick={() => router.back()}
            priority="secondary"
            iconId="fr-icon-arrow-left-line"
          >
            Retour
          </Button>
        ) : (
          <Button type="button" priority="secondary" onClick={secondaryAction.onClick}>
            Retour
          </Button>
        )
      ) : null}
      <SubmitButton disabled={!!submitDisabled}>{submitLabel}</SubmitButton>
    </div>
  );
};
