import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, Clock, Copy, Gift, HelpCircle, Repeat, Send, Ticket, Trophy, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import Config from '@/services/Config.ts';
import PromoService, { type RaffleOverview } from '@/services/Promo.ts';
import { useAuth } from '@/hooks/use-auth';
import { getTelegramWebApp } from '@/utils/telegram';
import { appHintTextClass } from '@/ui/app-styles';

import HowSheet from './HowSheet';
import { track } from '@/utils/analytics';
import './index.css';

function mediaUrl(path: string) {
  return `${Config.data.api.http.baseURL.replace(/\/$/, '')}/${path}`;
}

// Days, hours and minutes to the draw; refreshed every 30 seconds.
function useCountdown(target?: string) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  if (!target) return null;
  const left = Math.max(new Date(target).getTime() - now, 0);
  return {
    days: Math.floor(left / 86_400_000),
    hours: Math.floor((left % 86_400_000) / 3_600_000),
    minutes: Math.floor((left % 3_600_000) / 60_000),
  };
}

// The weekly prize draw: the prize, the time left, the player's tickets and
// how to get more (invite friends).
export default function Raffle() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const telegramWebApp = getTelegramWebApp();
  const [data, setData] = useState<RaffleOverview | null>(null);
  const [failed, setFailed] = useState(false);
  const [pictureFailed, setPictureFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  // The three steps to a ticket, opened on demand.
  const [howOpen, setHowOpen] = useState(false);
  const closeHow = useCallback(() => setHowOpen(false), []);
  const countdown = useCountdown(data?.draw_at);

  useEffect(() => {
    PromoService.getRaffle()
      .then((overview) => {
        setData(overview);
        track('raffle_view', { tickets: overview.my_tickets ?? 0 });
      })
      .catch(() => setFailed(true));
  }, []);

  const inviteUrl = useMemo(
    () => `${Config.data?.api.telegram.twaURL}?startapp=${user?.id}`,
    [user?.id]
  );

  const share = () => {
    track('raffle_invite', { tickets: data?.my_tickets ?? 0 });
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(t('raffle.share_text'))}`;
    if (telegramWebApp?.openTelegramLink) telegramWebApp.openTelegramLink(shareUrl);
    else window.open(shareUrl, '_blank', 'noopener');
  };

  const copy = () => {
    track('raffle_copy');
    navigator.clipboard?.writeText(inviteUrl).then(() => {
      setCopied(true);
      telegramWebApp?.HapticFeedback?.notificationOccurred('success');
      window.setTimeout(() => setCopied(false), 2500);
    }).catch(() => undefined);
  };

  if (failed || data?.enabled === false) return null;

  if (!data) {
    return <div className="raffle-card raffle-skeleton" role="status" aria-label={t('raffle.loading')} />;
  }

  const total = data.total_tickets ?? 0;
  const mine = data.my_tickets ?? 0;
  // Only for the rule in the how-to sheet: the overall count and the
  // threshold are not shown on the card.
  const minTickets = data.min_tickets ?? 0;
  // The chance if the draw took place now.
  const chance = total > 0 && mine > 0 ? Math.max(Math.round((mine / total) * 1000) / 10, 0.1) : 0;
  const drawDateText = data.draw_at
    ? new Date(data.draw_at).toLocaleString(i18n.language, { weekday: 'long', hour: '2-digit', minute: '2-digit' })
    : '';
  const drawDate = drawDateText.charAt(0).toLocaleUpperCase(i18n.language) + drawDateText.slice(1);
  const prize = data.prize;

  return (
    <section className="flex flex-col gap-3" aria-labelledby="raffle-title">
      <div className="raffle-card">
        <div className="raffle-glow" aria-hidden="true" />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="raffle-kicker">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              {t('raffle.kicker')}
            </span>
            <h2 id="raffle-title" className="text-[22px] font-bold leading-tight text-white">
              {prize?.name ?? t('raffle.prize_fallback')}
            </h2>
            {prize?.value_usd ? (
              <span className="text-sm text-[#cfe9f5]">{t('raffle.value', { value: prize.value_usd })}</span>
            ) : null}
          </div>

          <div className="raffle-prize">
            {prize?.image && !pictureFailed ? (
              <img
                src={mediaUrl(prize.image)}
                alt={prize.name}
                className="h-full w-full object-contain"
                onError={() => setPictureFailed(true)}
              />
            ) : (
              <Gift className="h-12 w-12 text-[#cfe9f5]" aria-hidden="true" />
            )}
          </div>
        </div>

        {countdown ? (
          <div className="relative mt-3 flex items-center gap-2 text-sm text-[#cfe9f5]">
            <Clock className="h-4 w-4 shrink-0 text-[#7fd3f5]" aria-hidden="true" />
            <span>
              {t('raffle.schedule', {
                date: drawDate,
                left: countdown.days > 0
                  ? t('raffle.left_days', { days: countdown.days, hours: countdown.hours })
                  : t('raffle.left_hours', { hours: countdown.hours, minutes: countdown.minutes }),
              })}
            </span>
          </div>
        ) : null}

        {/* No tickets yet: what one friend brings, not a row of zeros. */}
        {mine > 0 ? (
          <div className="relative mt-4 flex gap-2">
            <div className="raffle-chip">
              <Ticket className="h-4 w-4 text-[#7fd3f5]" aria-hidden="true" />
              {t('raffle.my_tickets', { count: mine })}
            </div>
            {chance ? (
              <div className="raffle-chip">{t('raffle.chance', { chance })}</div>
            ) : null}
          </div>
        ) : (
          <div className="relative mt-4 flex items-center gap-2.5 rounded-[12px] bg-[rgba(0,0,0,0.22)] px-3 py-2.5">
            <Ticket className="h-5 w-5 shrink-0 text-[#7fd3f5]" aria-hidden="true" />
            <span className="text-sm leading-5 text-[#e3f3fa]">{t('raffle.first_ticket')}</span>
          </div>
        )}

        <div className="relative mt-4 flex gap-2">
          <button type="button" className="raffle-invite" onClick={share}>
            <Send className="h-4 w-4" aria-hidden="true" />
            {t('raffle.invite')}
          </button>
          <button
            type="button"
            className="raffle-copy"
            onClick={copy}
            aria-label={t('raffle.copy')}
            title={t('raffle.copy')}
          >
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
        {copied ? <span className="relative mt-1.5 block text-xs text-[#cfe9f5]" role="status">{t('raffle.copied')}</span> : null}

        <button
          type="button"
          className="raffle-how-toggle"
          aria-haspopup="dialog"
          onClick={() => {
            track('raffle_how');
            setHowOpen(true);
          }}
        >
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
          {t('raffle.how.title')}
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <HowSheet open={howOpen} title={t('raffle.how.title')} onClose={closeHow}>
        <ol className="flex flex-col gap-4">
          {[
            [Users, t('raffle.how.invite')],
            [Ticket, t('raffle.how.play', { amount: data.friend_min_wager ?? 0 })],
            [Trophy, t('raffle.how.draw')],
            [Repeat, t('raffle.how.rollover', { min: minTickets })],
          ].map(([Icon, text], index) => {
            const StepIcon = Icon as typeof Users;
            return (
              <li key={index} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[rgba(127,211,245,0.14)] text-[#7fd3f5]">
                  <StepIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="pt-1.5 text-[15px] leading-6 text-[var(--color-text)]">{text as string}</span>
              </li>
            );
          })}
        </ol>
      </HowSheet>

      {data.rolled_over ? (
        <div className="rounded-[10px] border border-[rgba(245,180,0,0.3)] bg-[rgba(245,180,0,0.07)] px-4 py-3 text-sm leading-6 text-[#f5d27a]">
          {t('raffle.rolled_over')}
        </div>
      ) : null}

      {data.my_pending_friends ? (
        <p className={cn(appHintTextClass, 'px-1')}>
          {t('raffle.pending', { count: data.my_pending_friends, amount: data.friend_min_wager ?? 0 })}
        </p>
      ) : null}

      {data.last ? (
        <div className="flex items-center gap-3 rounded-[12px] border border-[rgba(255,255,255,0.06)] bg-[var(--color-surface-strong)] px-4 py-3">
          <Trophy className="h-5 w-5 shrink-0 text-[#f5b400]" aria-hidden="true" />
          <span className="text-sm leading-6 text-[var(--color-text)]">
            {data.last.status === 'rolled_over'
              ? t('raffle.last.rolled_over', { count: data.last.total_tickets ?? 0 })
              : data.last.you_won
                ? t('raffle.last.you_won', { prize: data.last.prize_name ?? '' })
                : t('raffle.last.winner', { name: data.last.winner_name ?? '***', prize: data.last.prize_name ?? '' })}
          </span>
        </div>
      ) : null}
    </section>
  );
}
