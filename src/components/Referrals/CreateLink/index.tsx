import { useState, FC } from 'react';
import { useTranslation } from "react-i18next";

import { RadioButton } from '@/ui/radiobutton';
import { useAuth } from "@/hooks/use-auth";
import { createLink, LinkType } from "@/services/Refs.ts";
import { isApiError } from '@/services/ApiError';
import { UserRole } from '@/types';
import { AmountInput } from '@/ui/amount-input';
import {
  appFieldGroupClass,
  appFieldLabelClass,
  appHintTextClass,
  appInputClassName,
  appPrimaryButtonClassName,
  appStatusWarningClass,
} from "@/ui/app-styles";

interface CreateLinkProps {
  isAgent?: boolean;
  onCreated?: () => void;
}

// Admins may give up to 100%; others up to their own share (the server checks
// the same).
const MAX_PERCENT = 100;

// One link: the share it gives (rakeback for a player, commission for an
// agent), one-time or reusable for players, and the button.
export const CreateLink: FC<CreateLinkProps> = ({ isAgent = false, onCreated }) => {
  const { t } = useTranslation();
  const { user } = useAuth();

  const limit = isAgent || user?.role === UserRole.Admin
    ? MAX_PERCENT
    : Math.min(Number(user?.rakeback) || 0, MAX_PERCENT);
  const [percent, setPercent] = useState(0);
  const [isReusable, setIsReusable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async () => {
    setError('');
    if (!Number.isFinite(percent) || percent < 0 || percent > limit) {
      setError(t('frens.create_link.out_of_range', { max: limit }));
      return;
    }
    setBusy(true);
    try {
      await createLink({
        reusable: isAgent ? false : isReusable,
        commission: isAgent ? percent : 0,
        rakeback: isAgent ? 0 : percent,
        type: isAgent ? LinkType.Agent : LinkType.Player,
      });
      setPercent(0);
      onCreated?.();
    } catch (e) {
      setError(isApiError(e) ? e.message : t('frens.create_link.failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <label className={appFieldGroupClass}>
        <span className="flex items-baseline justify-between gap-2">
          <span className={appFieldLabelClass}>{isAgent ? t('frens.create_link.commission') : t('frens.create_link.rakeback')}</span>
          <span className={appHintTextClass}>{t('frens.create_link.up_to', { max: limit })}</span>
        </span>
        <div className="relative">
          <AmountInput
            className={appInputClassName('pr-9')}
            decimals={0}
            value={percent}
            onValueChange={(value) => setPercent(Number(value) || 0)}
          />
          <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[rgba(148,154,162,0.9)]" aria-hidden="true">%</span>
        </div>
      </label>

      {!isAgent ? (
        <div className="flex items-center justify-between gap-3 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3">
          <span className="flex flex-col">
            <span className="text-sm font-semibold text-white">{t('frens.create_link.reusable')}</span>
            <span className={appHintTextClass}>{isReusable ? t('frens.create_link.reusable_hint') : t('frens.create_link.onetime_hint')}</span>
          </span>
          <RadioButton value={isReusable} label={t('frens.create_link.reusable')} onClick={() => setIsReusable(!isReusable)} />
        </div>
      ) : null}

      <button className={appPrimaryButtonClassName()} type="button" disabled={busy} onClick={() => void handleCreate()}>
        {t('frens.create_link.create')}
      </button>
      {error ? <span className={appStatusWarningClass}>{error}</span> : null}
    </div>
  );
};
