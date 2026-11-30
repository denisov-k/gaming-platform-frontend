import { FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Copy, Send } from 'lucide-react';

import Config from "@/services/Config.ts";
import { getLinks, LinkType, ReferralLinkRow } from "@/services/Refs.ts";
import { getTelegramWebApp } from "@/utils/telegram";
import {
  appActionIconButtonClass,
  appEmptyStateClass,
  appHintTextClass,
  appSectionClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from "@/ui/app-styles";

type LinksProps = {
  isSuperAgent: boolean;
  // Changes when a link is created: the list is read again.
  reloadKey?: number;
}

// The links made so far, newest first: what each gives, and buttons to send
// or copy it.
export const Links: FC<LinksProps> = ({ isSuperAgent, reloadKey = 0 }) => {
  const { t } = useTranslation();

  const baseUrl = Config.data?.api.telegram.twaURL;
  const telegramWebApp = getTelegramWebApp();

  const [links, setLinks] = useState<ReferralLinkRow[] | null>(null);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'success' | 'warning'>('success');

  const urlOf = (link: ReferralLinkRow) => `${baseUrl}?startapp=x${link.id}`;

  const handleCopy = (url: string) => {
    void navigator.clipboard.writeText(url);
    setMessage(t('frens.links.messages.copied'));
    setMessageTone('success');
  };

  const handleShare = (url: string) => {
    if (!telegramWebApp) {
      setMessage(t('frens.links.messages.telegram_only'));
      setMessageTone('warning');
      return;
    }
    telegramWebApp.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent(url));
    setMessage('');
  };

  useEffect(() => {
    getLinks(isSuperAgent ? LinkType.Agent : LinkType.Player).then((list) => {
      setLinks([...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
    }).catch((error) => {
      console.error('Failed to load referral links:', error);
      setLinks([]);
      setMessage(t('frens.links.messages.load_failed'));
      setMessageTone('warning');
    });
  }, [isSuperAgent, reloadKey, t]);

  return (
    <div className={`${appSectionClass} gap-3 text-sm`}>
      <span className={appTitleClass}>
        {t('frens.links.title')}{links?.length ? <span className="ml-1.5 text-[var(--color-muted)]">{links.length}</span> : null}
      </span>
      {links === null ? null : links.length ? links.map((link) => (
        <div className="flex items-center justify-between gap-3 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-2.5" key={link.id}>
          <div className="flex min-w-0 flex-col">
            <span className="font-semibold text-white">
              {isSuperAgent
                ? t('frens.links.commission_value', { value: link.commission })
                : t('frens.links.rakeback_value', { value: link.rakeback })}
            </span>
            <span className={appHintTextClass}>
              {!isSuperAgent ? `${link.reusable ? t('frens.links.reusable_short') : t('frens.links.onetime_short')} · ` : ''}
              {new Date(link.created_at).toLocaleDateString()}
              {link.activations ? ` · ${t('frens.links.activations', { count: link.activations })}` : ''}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button className={appActionIconButtonClass} type="button" aria-label={t('frens.links.share')} onClick={() => handleShare(urlOf(link))}>
              <Send className="h-5 w-5" />
            </button>
            <button className={appActionIconButtonClass} type="button" aria-label={t('frens.links.copy')} onClick={() => handleCopy(urlOf(link))}>
              <Copy className="h-5 w-5" />
            </button>
          </div>
        </div>
      )) : <span className={appEmptyStateClass}>{t('frens.links.empty')}</span>}
      {message ? <span className={messageTone === 'warning' ? appStatusWarningClass : appStatusSuccessClass}>{message}</span> : null}
    </div>
  );
};
