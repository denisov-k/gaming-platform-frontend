import { FC, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Copy, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';

import Config from "@/services/Config.ts";
import { getReferrals, getReferralsInfo } from "@/services/Refs.ts";
import { getTelegramWebApp } from "@/utils/telegram";
import { track } from "@/utils/analytics";

import './index.css';

const money = (value: number) => `${value.toFixed(2).replace(/\.00$/, '')} $`;

// Inviting friends: one card - the share in large figures, what it means in
// money, how far the player has got, and one button that sends the link.
// The link itself is not shown (a long t.me address told nobody anything):
// it is shared, or copied with the second button. How it works folds out.
// The share: backend services/ReferralRewards.
export const InviteFriends: FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();

  const [copied, setCopied] = useState(false);
  const [percent, setPercent] = useState<number | null>(null);
  const [friends, setFriends] = useState(0);
  const [earned, setEarned] = useState(0);
  const [howOpen, setHowOpen] = useState(false);
  const baseUrl = Config.data?.api.telegram.twaURL;
  const referralUrl = useMemo(() => `${baseUrl}?startapp=${user?.id}`, [baseUrl, user?.id]);
  const telegramWebApp = getTelegramWebApp();

  useEffect(() => {
    getReferralsInfo()
      .then((stats) => {
        const terms = (stats as { referral?: { enabled?: boolean; turnover_percent?: number } }).referral;
        setPercent(terms?.enabled ? Number(terms.turnover_percent) || 0 : 0);
      })
      .catch(() => setPercent(0));
    getReferrals()
      .then((list) => {
        setFriends(list.length);
        setEarned(list.reduce((sum, row) => sum + (Number(row.earnings) || 0), 0));
      })
      .catch(() => undefined);
  }, []);

  const handleCopy = () => {
    void navigator.clipboard?.writeText(referralUrl);
    track('invite', { action: 'copy' });
    telegramWebApp?.HapticFeedback?.notificationOccurred('success');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };
  const handleShare = () => {
    track('invite', { action: 'share' });
    const text = t('frens.invite_friends.share_text');
    const url = `https://t.me/share/url?url=${encodeURIComponent(referralUrl)}&text=${encodeURIComponent(text)}`;
    if (telegramWebApp?.openTelegramLink) telegramWebApp.openTelegramLink(url);
    else handleCopy();
  };

  const share = percent ?? 1;

  return (
    <div id="invite-friends" className="invite-card">
      <div className="invite-glow" aria-hidden="true" />

      <div className="invite-hero">
        <span className="invite-percent">{share}%</span>
        <div className="invite-hero-text">
          <span className="invite-title">{t('frens.invite_friends.title_line')}</span>
          <span className="invite-forever">{t('frens.invite_friends.forever')}</span>
        </div>
      </div>

      <div className="invite-example" aria-label={t('frens.invite_friends.example', { bet: '100 $', earned: money(share) })}>
        <span className="invite-example-chip">{t('frens.invite_friends.friend_bets', { bet: '100 $' })}</span>
        <ArrowRight className="h-4 w-4 shrink-0 text-[#57d37a]" aria-hidden="true" />
        <span className="invite-example-chip won">{t('frens.invite_friends.you_get', { earned: money(share) })}</span>
      </div>

      <div className="invite-stats">
        <div>
          <span className="invite-stat-value">{friends}</span>
          <span className="invite-stat-label">{t('frens.invite_friends.friends')}</span>
        </div>
        <div>
          <span className="invite-stat-value green">{money(earned)}</span>
          <span className="invite-stat-label">{t('frens.invite_friends.earned')}</span>
        </div>
      </div>

      <div className="invite-actions">
        <button type="button" className="invite-share" onClick={handleShare}>
          <Send className="h-5 w-5" aria-hidden="true" />
          {t('frens.invite_friends.invite')}
        </button>
        <button type="button" className={cn('invite-copy', copied && 'done')} onClick={handleCopy} aria-label={t('frens.invite_friends.copy')}>
          {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>
      {copied ? <span className="invite-copied" role="status">{t('frens.invite_friends.copied')}</span> : null}

      <button type="button" className="invite-how-toggle" aria-expanded={howOpen} onClick={() => setHowOpen((open) => !open)}>
        {t('frens.invite_friends.how')}
        <ChevronDown className={cn('h-4 w-4 transition-transform', howOpen && 'rotate-180')} aria-hidden="true" />
      </button>
      {howOpen ? (
        <ol className="invite-how">
          {['step_1', 'step_2', 'step_3'].map((step, index) => (
            <li key={step}>
              <span className="invite-how-n">{index + 1}</span>
              <span>{t(`frens.invite_friends.${step}`, { percent: share })}</span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
};
