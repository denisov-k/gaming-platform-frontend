import { useState } from 'react';

import { useAuth } from '@/hooks/use-auth';

import './index.css';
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
    <div id='profile'>
      <div className='user-info'>
        <div>
          <label>{ t('profile.id') }</label>
          <input defaultValue={user?.id} readOnly/>
        </div>
        <div>
          <label>{ t('profile.role') }</label>
          <input defaultValue={user?.role} readOnly/>
        </div>
        <div>
          <label>Email</label>
          <input defaultValue={user?.email || '-'} readOnly/>
        </div>
        <div>
          <label>Balance</label>
          <input defaultValue={typeof user?.balance === 'number' ? user.balance.toFixed(2) : '0.00'} readOnly/>
        </div>
        <LanguageSwitcher></LanguageSwitcher>
      </div>
      <div className='button' onClick={() => void handleSignOut()}>
        { isSigningOut ? 'Signing out...' : t('profile.sign_out') }
      </div>
    </div>
  );
}
