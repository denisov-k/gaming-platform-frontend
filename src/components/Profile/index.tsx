import { useState } from 'react';

import { useAuth } from '@/hooks/use-auth';

import LanguageSwitcher from "./LanguageSwitcher";
import {useTranslation} from "react-i18next";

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
    <div id='profile' className="mx-1 my-2 flex w-full flex-col items-center justify-center rounded-lg bg-black/40 p-5">
      <div className='flex w-full max-w-[320px] flex-col items-end gap-1'>
        <div className="flex w-full items-center justify-between gap-3">
          <label className="text-[13px] text-white">{ t('profile.id') }</label>
          <input className="w-[175px] rounded-md bg-white/10 px-2 py-1 text-[13px] text-[#b6b6b6]" defaultValue={user?.id} readOnly/>
        </div>
        <div className="flex w-full items-center justify-between gap-3">
          <label className="text-[13px] text-white">{ t('profile.role') }</label>
          <input className="w-[175px] rounded-md bg-white/10 px-2 py-1 text-[13px] text-[#b6b6b6]" defaultValue={user?.role} readOnly/>
        </div>
        <div className="flex w-full items-center justify-between gap-3">
          <label className="text-[13px] text-white">Email</label>
          <input className="w-[175px] rounded-md bg-white/10 px-2 py-1 text-[13px] text-[#b6b6b6]" defaultValue={user?.email || '-'} readOnly/>
        </div>
        <div className="flex w-full items-center justify-between gap-3">
          <label className="text-[13px] text-white">Balance</label>
          <input className="w-[175px] rounded-md bg-white/10 px-2 py-1 text-[13px] text-[#b6b6b6]" defaultValue={typeof user?.balance === 'number' ? user.balance.toFixed(2) : '0.00'} readOnly/>
        </div>
        <LanguageSwitcher></LanguageSwitcher>
      </div>
      <div className='mt-2 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-[#3b92bb] px-5 py-[5px] text-[9px] font-extrabold text-[#3b92bb]' onClick={() => void handleSignOut()}>
        { isSigningOut ? 'Signing out...' : t('profile.sign_out') }
      </div>
    </div>
  );
}
