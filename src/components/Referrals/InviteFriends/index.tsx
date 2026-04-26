import { FC, useMemo, useState } from 'react';
import { ReactSVG } from 'react-svg';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/use-auth';

import copyIcon from '@/assets/images/referrals/copy.svg';
import telegramIcon from '@/assets/images/referrals/share.svg';

import Config from "@/services/Config.ts";
import { getTelegramWebApp } from "@/utils/telegram";

import {ShadowContainer} from "@/ui/shadow-container";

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
      <div id="invite-friends" className="flex flex-col gap-4 text-white">
        <p className="text-sm leading-6 text-[#d8eff9]">{ t('frens.invite_friends.description') }</p>
        <div onClick={handleCopy}>
          <input className="w-full rounded-2xl border border-[#1f536f] bg-[#071d2f] px-4 py-3 text-sm text-white outline-none" readOnly value={referralUrl} />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <button onClick={handleShare} className='flex items-center justify-center gap-2 rounded-2xl bg-[#24a1de] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#36ade6]' type="button">
            <ReactSVG src={telegramIcon} className="h-5 w-5" />
            <span>{ t('frens.invite_friends.share') }</span>
          </button>
          <button onClick={handleCopy} className='flex items-center justify-center gap-2 rounded-2xl bg-[#3b92bb] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#4ea5cd]' type="button">
            <ReactSVG src={copyIcon} className="h-5 w-5" />
            <span>{ copied ? t('frens.invite_friends.copied') : t('frens.invite_friends.copy') }</span>
          </button>
        </div>
      </div>
    </ShadowContainer>
  );
};
