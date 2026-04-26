import { FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ReactSVG } from 'react-svg';

import Config from "@/services/Config.ts";
import { getLinks, LinkType, ReferralLinkRow } from "@/services/Refs.ts";
import { getTelegramWebApp } from "@/utils/telegram";

import copyIcon from '@/assets/images/referrals/copy.svg';
import shareIcon from '@/assets/images/referrals/share.svg';
import {
  appActionIconButtonClass,
  appEmptyStateClass,
  appKickerClass,
  appMutedPanelClass,
  appStatusSuccessClass,
  appSubtitleClass,
  appStatusWarningClass,
  appTableHeaderClass,
  appTableRowClass,
  appTitleClass,
} from "@/ui/app-styles";


type LinksProps = {
  isSuperAgent: boolean;
}

export const Links: FC<LinksProps> = ({ isSuperAgent }) => {
  const { t } = useTranslation();

  const baseUrl = Config.data?.api.telegram.twaURL;
  const telegramWebApp = getTelegramWebApp();

  const [linksList, setLinksList] = useState<ReferralLinkRow[]>([]);
  const [urlsList, setUrlsList] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    setMessage('Link copied to clipboard.');
  };

  const handleShare = (url: string) => {
    const text = "";

    if (!telegramWebApp) {
      setMessage('Sharing is available only inside Telegram.');
      return;
    }

    telegramWebApp.openTelegramLink('https://t.me/share/url?url=' + url + '&text=' + text);
    setMessage('Telegram share opened.');
  };

  useEffect(() => {
    getLinks(isSuperAgent ? LinkType.Agent : LinkType.Player).then((list) => {
      setLinksList(list);
      setUrlsList(list.map((link) => `${baseUrl}?startapp=x${link.id}`));
      setMessage('');
    }).catch((error) => {
      console.error('Failed to load referral links:', error);
      setLinksList([]);
      setUrlsList([]);
      setMessage('Failed to load referral links.');
    });
  }, [baseUrl, isSuperAgent]);

  return (
    <div className="flex flex-col gap-3 text-sm text-white">
      <div className={appMutedPanelClass}>
        <div className="flex flex-col gap-1">
          <span className={appKickerClass}>Links</span>
          <span className={appTitleClass}>Generated links</span>
          <span className={appSubtitleClass}>Reuse or share your invite links directly from Telegram.</span>
        </div>
      </div>
      <div className={`${appTableHeaderClass} hidden md:grid md:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))_auto]`}>
        <div>{ t('frens.links.created_at') }</div>
        { !isSuperAgent ? <div>{ t('frens.links.rakeback') }</div> : null }
        { isSuperAgent ? <div>{ t('frens.links.commission') }</div> : null }
        { !isSuperAgent ? <div>{ t('frens.links.reusable') }</div> : null }
        <div></div>
      </div>
      {
        (linksList.length > 0 ? linksList.map((link, index: number) => (
          <div className={`${appTableRowClass} grid gap-3 p-4 md:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))_auto] md:items-center`} key={index}>
            <div className="space-y-1">
              <div className={`${appKickerClass} md:hidden`}>{ t('frens.links.created_at') }</div>
              <div>{ (new Date(link.created_at)).toLocaleString() }</div>
            </div>
            { !isSuperAgent ? <div className="space-y-1"><div className={`${appKickerClass} md:hidden`}>{ t('frens.links.rakeback') }</div><div>{link.rakeback}</div></div> : null }
            { isSuperAgent ? <div className="space-y-1"><div className={`${appKickerClass} md:hidden`}>{ t('frens.links.commission') }</div><div>{link.commission}</div></div> : null }
            { !isSuperAgent ? <div className="space-y-1"><div className={`${appKickerClass} md:hidden`}>{ t('frens.links.reusable') }</div><div>{link.reusable ? 'Yes' : 'No'}</div></div> : null }
            <div className="flex items-center justify-end gap-2">
              <button className={appActionIconButtonClass} type="button" onClick={() => handleShare(urlsList[index])}>
                <ReactSVG className="h-5 w-5" src={shareIcon}></ReactSVG>
              </button>
              <button className={appActionIconButtonClass} type="button" onClick={() => handleCopy(urlsList[index])}>
                <ReactSVG className="h-5 w-5" src={copyIcon}></ReactSVG>
              </button>
            </div>
          </div>
        )) : <span className={appEmptyStateClass}>{ t('frens.links.empty') }</span>)
      }
      {message ? <span className={message.includes('Failed') ? appStatusWarningClass : appStatusSuccessClass}>{message}</span> : null}
    </div>
  );
};
