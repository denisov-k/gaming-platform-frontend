import { useState } from 'react';

import { useAuth } from '@/hooks/use-auth';

import LanguageSwitcher from "./LanguageSwitcher";
import {useTranslation} from "react-i18next";
import {
  appFieldLabelClass,
  appInputClassName,
  appMutedPanelClass,
  appOutlineButtonClassName,
  appSectionClass,
  appTitleClass,
} from "@/ui/app-styles";

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex w-full items-center justify-between gap-3">
      <label className={appFieldLabelClass}>{label}</label>
      <input className={appInputClassName("w-[190px] text-sm text-[#b6b6b6]")} defaultValue={value} readOnly />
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
      <span className={appTitleClass}>Profile</span>
      <div className={appMutedPanelClass}>
        <p className="text-sm leading-6 text-[#d8eff9]">Review your account details, current balance and change the interface language.</p>
      </div>
      <div className='flex w-full flex-col gap-3'>
        <ProfileRow label={t('profile.id')} value={String(user?.id ?? '-')} />
        <ProfileRow label={t('profile.role')} value={String(user?.role ?? '-')} />
        <ProfileRow label="Email" value={user?.email || '-'} />
        <ProfileRow label="Balance" value={typeof user?.balance === 'number' ? user.balance.toFixed(2) : '0.00'} />
        <LanguageSwitcher></LanguageSwitcher>
      </div>
      <button className={appOutlineButtonClassName("mt-2")} type="button" onClick={() => void handleSignOut()}>
        { isSigningOut ? 'Signing out...' : t('profile.sign_out') }
      </button>
    </div>
  );
}
