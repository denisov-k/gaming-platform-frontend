import { FC, useMemo, useState } from 'react';
import { ReactSVG } from 'react-svg';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/use-auth';

import copyIcon from '@/assets/images/referrals/copy.svg';
import telegramIcon from '@/assets/images/referrals/share.svg';

import Config from "@/services/Config.ts";
import { getTelegramWebApp } from "@/utils/telegram";

import {ShadowContainer} from "@/ui/shadow-container";
import {
  appFieldLabelClass,
  appInputClassName,
  appMutedPanelClass,
  appPrimaryButtonClassName,
  appSectionClass,
  appStatusInfoClass,
  appStatusSuccessClass,
  appSubtitleClass,
  appTitleClass,
} from "@/ui/app-styles";

interface InviteClipboardProps {
  id?: number;
}

export const InviteFriends: FC<InviteClipboardProps> = () => {
  const { t } = useTranslation();
  const { user } = useAuth();


  const [copied, setCopied] = useState(false);
  const baseUrl = Config.data?.api.telegram.twaURL;
  const referralUrl = useMemo(() => `${baseUrl}?startapp=${user?.id}`, [baseUrl, user?.id]);
  const telegramWebApp = getTelegramWebApp();

  const handleCopy = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 4000);
  };
  const handleShare = () => {
    const text = "";
    telegramWebApp?.openTelegramLink('https://t.me/share/url?url=' + referralUrl + '&text=' + text);
  };

  return (
    <ShadowContainer>
      <div id="invite-friends" className={appSectionClass}>
        <span className={appTitleClass}>{ t('frens.navigation.invite_friends') }</span>
        <div className={appMutedPanelClass}>
          <p className={appSubtitleClass}>{ t('frens.invite_friends.description') }</p>
        </div>
        <div onClick={handleCopy}>
          <div className="mb-2">
            <span className={appFieldLabelClass}>{t('frens.invite_friends.referral_label')}</span>
          </div>
          <input className={appInputClassName()} readOnly value={referralUrl} />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <button onClick={handleShare} className={`${appPrimaryButtonClassName('bg-[#24a1de] hover:bg-[#36ade6]')} flex items-center justify-center gap-2`} type="button">
            <ReactSVG src={telegramIcon} className="h-5 w-5" />
            <span>{ t('frens.invite_friends.share') }</span>
          </button>
          <button onClick={handleCopy} className={`${appPrimaryButtonClassName()} flex items-center justify-center gap-2`} type="button">
            <ReactSVG src={copyIcon} className="h-5 w-5" />
            <span>{ copied ? t('frens.invite_friends.copied') : t('frens.invite_friends.copy') }</span>
          </button>
        </div>
        {copied ? <span className={appStatusSuccessClass}>{t('frens.invite_friends.copied')}</span> : null}
        {!telegramWebApp ? <span className={appStatusInfoClass}>{t('frens.invite_friends.telegram_only')}</span> : null}
      </div>
    </ShadowContainer>
  );
};
