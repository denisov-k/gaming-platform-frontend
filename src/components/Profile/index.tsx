import { useState } from 'react';

import { useAuth } from '@/hooks/use-auth';

import LanguageSwitcher from "./LanguageSwitcher";
import {useTranslation} from "react-i18next";
import {
  appFieldLabelClass,
  appInputClassName,
  appKickerClass,
  appMutedPanelClass,
  appOutlineButtonClassName,
  appSectionClass,
  appSubtitleClass,
  appTitleClass,
} from "@/ui/app-styles";

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)_minmax(140px,44%)] items-center gap-3 rounded-[10px] border border-[rgba(0,0,0,0.82)] bg-[rgba(24,26,30,0.98)] px-3.5 py-2.5">
      <label className={`${appFieldLabelClass} min-w-0`}>{label}</label>
      <input className={appInputClassName("h-auto w-full border-0 bg-transparent px-0 py-0 text-right text-sm text-[var(--color-text)] focus:border-0")} defaultValue={value} readOnly />
    </div>
  );
}

export default function Profile() {
  const { t } = useTranslation();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const { signOut, user } = useAuth();

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div id='profile' className={appSectionClass}>
      <div className="flex flex-col gap-1">
        <span className={appKickerClass}>{t('profile.kicker')}</span>
        <span className={appTitleClass}>{t('profile.title')}</span>
      </div>
      <div className={appMutedPanelClass}>
        <p className={appSubtitleClass}>{t('profile.subtitle')}</p>
      </div>
      <div className='flex w-full flex-col gap-2.5'>
        <ProfileRow label={t('profile.id')} value={String(user?.id ?? '-')} />
        <ProfileRow label={t('profile.role')} value={String(user?.role ?? '-')} />
        <ProfileRow label={t('profile.email')} value={user?.email || '-'} />
        <ProfileRow label={t('profile.balance')} value={typeof user?.balance === 'number' ? user.balance.toFixed(2) : '0.00'} />
        <LanguageSwitcher></LanguageSwitcher>
      </div>
      <button className={appOutlineButtonClassName("mt-2")} type="button" onClick={() => void handleSignOut()}>
        { isSigningOut ? t('profile.signing_out') : t('profile.sign_out') }
      </button>
    </div>
  );
}
