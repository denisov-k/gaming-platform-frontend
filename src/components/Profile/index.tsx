import { ShadowContainer } from "@/ui/shadow-container";
import { useState } from 'react';

import { useAuth } from '@/hooks/use-auth';

import LanguageSwitcher from "./LanguageSwitcher";
import { getTelegramWebApp } from "@/utils/telegram";
import { useNavigate } from "react-router-dom";
import { UserRole } from "@/types";
import {useTranslation} from "react-i18next";
import {
  appAuthLinkClass,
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
    <div className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-2.5">
      <label className={`${appFieldLabelClass} min-w-0`}>{label}</label>
      <input className={appInputClassName("h-auto w-full border-0 bg-transparent px-0 py-0 text-right text-sm text-[var(--color-text)] focus:border-0")} defaultValue={value} readOnly />
    </div>
  );
}

// Documents are static pages served next to the app (public/legal), so they
// open without signing in and the same address can be given to @BotFather.
const LEGAL_DOCUMENTS = [
  { key: 'terms', href: '/legal/terms.html' },
  { key: 'privacy', href: '/legal/privacy.html' },
] as const;

function openDocument(href: string) {
  const url = new URL(href, window.location.origin).toString();
  const telegramWebApp = getTelegramWebApp();

  // Inside Telegram a plain link would replace the mini app.
  if (telegramWebApp?.openLink) {
    telegramWebApp.openLink(url);
    return;
  }

  window.open(url, '_blank', 'noopener');
}

export default function Profile() {
  const { t } = useTranslation();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const { signOut, user } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <ShadowContainer>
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
        {/* Only staff and agents see a role: for a player it says nothing. */}
        {user?.role && user.role !== UserRole.User ? (
          <ProfileRow label={t('profile.role')} value={String(user.role)} />
        ) : null}
        <ProfileRow label={t('profile.email')} value={user?.email || '-'} />
        <LanguageSwitcher></LanguageSwitcher>
      </div>
      {user?.role === UserRole.Admin ? (
        <button className={appOutlineButtonClassName()} type="button" onClick={() => navigate('/admin')}>
          {t('admin.withdrawals.title')}
        </button>
      ) : null}
      <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label={t('profile.documents')}>
        {LEGAL_DOCUMENTS.map((document) => (
          <a
            key={document.key}
            className={appAuthLinkClass}
            href={document.href}
            onClick={(event) => {
              event.preventDefault();
              openDocument(document.href);
            }}
          >
            {t(`profile.legal.${document.key}`)}
          </a>
        ))}
      </nav>
      <button className={appOutlineButtonClassName("mt-2")} type="button" onClick={() => void handleSignOut()}>
        { isSigningOut ? t('profile.signing_out') : t('profile.sign_out') }
      </button>
    </div>
    </ShadowContainer>
  );
}
