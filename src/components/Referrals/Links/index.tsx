import { FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ReactSVG } from 'react-svg';

import Config from "@/services/Config.ts";
import { getLinks, LinkType, ReferralLinkRow } from "@/services/Refs.ts";
import { getTelegramWebApp } from "@/utils/telegram";

import copyIcon from '@/assets/images/referrals/copy.svg';
import shareIcon from '@/assets/images/referrals/share.svg';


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
      <div className="hidden grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))_auto] gap-3 rounded-2xl bg-[#06243a] px-4 py-3 font-medium text-[#9cc8de] md:grid">
        <div>{ t('frens.links.created_at') }</div>
        { !isSuperAgent ? <div>{ t('frens.links.rakeback') }</div> : null }
        { isSuperAgent ? <div>{ t('frens.links.commission') }</div> : null }
        { !isSuperAgent ? <div>{ t('frens.links.reusable') }</div> : null }
        <div></div>
      </div>
      {
        (linksList.length > 0 ? linksList.map((link, index: number) => (
          <div className="grid gap-3 rounded-2xl bg-[#082032] p-4 md:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))_auto] md:items-center" key={index}>
            <div className="space-y-1">
              <div className="text-xs uppercase tracking-wide text-[#9cc8de] md:hidden">{ t('frens.links.created_at') }</div>
              <div>{ (new Date(link.created_at)).toLocaleString() }</div>
            </div>
            { !isSuperAgent ? <div className="space-y-1"><div className="text-xs uppercase tracking-wide text-[#9cc8de] md:hidden">{ t('frens.links.rakeback') }</div><div>{link.rakeback}</div></div> : null }
            { isSuperAgent ? <div className="space-y-1"><div className="text-xs uppercase tracking-wide text-[#9cc8de] md:hidden">{ t('frens.links.commission') }</div><div>{link.commission}</div></div> : null }
            { !isSuperAgent ? <div className="space-y-1"><div className="text-xs uppercase tracking-wide text-[#9cc8de] md:hidden">{ t('frens.links.reusable') }</div><div>{link.reusable ? 'Yes' : 'No'}</div></div> : null }
            <div className="flex items-center justify-end gap-2">
              <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0d3553] transition hover:bg-[#13466c]" type="button" onClick={() => handleShare(urlsList[index])}>
                <ReactSVG className="h-5 w-5" src={shareIcon}></ReactSVG>
              </button>
              <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0d3553] transition hover:bg-[#13466c]" type="button" onClick={() => handleCopy(urlsList[index])}>
                <ReactSVG className="h-5 w-5" src={copyIcon}></ReactSVG>
              </button>
            </div>
          </div>
        )) : <span className="rounded-2xl bg-[#082032] px-4 py-6 text-center text-[#9cc8de]">{ t('frens.links.empty') }</span>)
      }
      {message ? <span className="rounded-2xl bg-[#082032] px-4 py-3 text-center text-[#ffd166]">{message}</span> : null}
    </div>
  );
};
