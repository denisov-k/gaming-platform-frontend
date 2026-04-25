import {FC, useEffect, useState} from "react";
import {useTranslation} from "react-i18next";
import { ReactSVG } from 'react-svg';

import Config from "@/services/Config.ts";
import { getLinks, LinkType, ReferralLinkRow } from "@/services/Refs.ts";
import { getTelegramWebApp } from "@/utils/telegram";

import copyIcon from '@/assets/images/referrals/copy.svg';
import shareIcon from '@/assets/images/referrals/share.svg';
import deleteIcon from '@/assets/images/referrals/delete.svg';

import './index.css';

type LinksProps = {
  isSuperAgent: boolean;
}

export const Links: FC<LinksProps> = ({ isSuperAgent }) => {
  const { t } = useTranslation();

  const baseUrl = Config.data?.api.telegram.twaURL;
  const telegramWebApp = getTelegramWebApp();

  const [linksList, setLinksList] = useState<ReferralLinkRow[]>([]);
  const [urlsList, setUrlsList] = useState<string[]>([]);

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('Copied to clipboard!');
  };
  const handleShare = (url: string) => {
    const text = "";

    telegramWebApp?.openTelegramLink('https://t.me/share/url?url=' + url + '&text=' + text);
  };
  const handleDelete = (index: number)=> {
    const urlsResult = [...urlsList.slice(0, index), ...urlsList.slice(index + 1)];
    setUrlsList(urlsResult);

    const linksResult = [...linksList.slice(0, index), ...linksList.slice(index + 1)];
    setLinksList(linksResult);
  }

  useEffect(() => {
    getLinks(isSuperAgent ? LinkType.Agent : LinkType.Player).then((list) => {
      setLinksList(list);

      const urlsList = list.map((link) => `${baseUrl}?startapp=x${link.id}`);
      setUrlsList(urlsList);
    }).catch((error) => {
      console.error('Failed to load referral links:', error);
      setLinksList([]);
      setUrlsList([]);
    })
  }, [baseUrl, isSuperAgent]);

  return (
    <div className="links-table">
      <div className="header row">
        <div>{ t('frens.links.created_at') }</div>
        { !isSuperAgent ? <div>{ t('frens.links.rakeback') }</div> : null }
        { isSuperAgent ? <div>{ t('frens.links.commission') }</div> : null }
        { !isSuperAgent ? <div>{ t('frens.links.reusable') }</div> : null }
        <div className="actions"></div>
      </div>
      {
        linksList.length && linksList.map((link, index: number) => (
          <div className="row" key={index}>
            <div>
              { (new Date(link.created_at)).toLocaleString() }
            </div>
            { !isSuperAgent ? <div>{link.rakeback}</div> : null }
            { isSuperAgent ? <div>{link.commission}</div> : null }
            { !isSuperAgent ? <div>{link.reusable ? 'Да' : 'Нет'}</div> : null }
            <div className="actions">
              <ReactSVG className="action" src={deleteIcon} onClick={() => handleDelete(index)}></ReactSVG>
              <ReactSVG className="action" src={shareIcon} onClick={() => handleShare(urlsList[index])}></ReactSVG>
              <ReactSVG className="action" src={copyIcon} onClick={() => handleCopy(urlsList[index])}></ReactSVG>
            </div>
          </div>
        )) || <span className="empty">{ t('frens.links.empty') }</span>
      }
    </div>
  );
};
