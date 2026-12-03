import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Clock, Gift } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import PromoService, { type DailyBoxPrize } from '@/services/Promo';
import { isApiError } from '@/services/ApiError';
import { useAuth } from '@/hooks/use-auth';
import { refreshDailyBox, setDailyBox, useDailyBox } from '@/hooks/use-daily-box';
import { getTelegramWebApp, requestWriteAccess, triggerTelegramImpact, triggerTelegramNotification } from '@/utils/telegram';
import { track } from '@/utils/analytics';
import './index.css';

// How long the box shakes before it opens, ms: the prize is known by then or
// shown as soon as it is.
const SHAKE_MS = 900;

const money = (value: number) => `${Number(value).toFixed(2).replace(/\.00$/, '')} $`;

// Hours, minutes and seconds to the next box; refreshed every second while a
// box is waited for.
function useTimeLeft(target?: string, running = false) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  if (!target) return null;
  const left = Math.max(new Date(target).getTime() - now, 0);
  const pad = (value: number) => String(value).padStart(2, '0');
  return {
    over: left <= 0,
    text: `${pad(Math.floor(left / 3_600_000))}:${pad(Math.floor((left % 3_600_000) / 60_000))}:${pad(Math.floor((left % 60_000) / 1000))}`,
  };
}

interface DailyBoxProps {
  // The balance changed: a money prize was credited.
  afterOpen?: () => void;
}

// The box of the day, first in the promo section: once a day the player
// opens it and finds a prize to play with. While today's is closed the promo
// tab carries a mark (components/Navigation).
export default function DailyBox({ afterOpen }: DailyBoxProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const box = useDailyBox(user?.id);
  const [phase, setPhase] = useState<'idle' | 'shaking' | 'opened'>('idle');
  const [prize, setPrize] = useState<DailyBoxPrize | null>(null);
  const [error, setError] = useState('');
  const [showPrizes, setShowPrizes] = useState(false);
  const shown = useRef(false);
  const available = Boolean(box?.available);
  const timeLeft = useTimeLeft(box?.next_at, Boolean(box?.enabled) && !available);

  // Counted once per visit to the section.
  useEffect(() => {
    if (!box?.enabled || shown.current) return;
    shown.current = true;
    track('daily_box', { action: 'shown', available: Boolean(box.available) });
  }, [box]);

  // The day is over while the section is open: a new box.
  useEffect(() => {
    if (!timeLeft?.over || available || phase === 'shaking') return;
    setPhase('idle');
    setPrize(null);
    void refreshDailyBox();
  }, [timeLeft?.over, available, phase]);

  if (!box?.enabled) return null;

  const fail = (code?: string) => {
    setPhase('idle');
    triggerTelegramNotification('error');
    setError(t(`daily_box.errors.${code === 'bot_not_allowed' || code === 'telegram_required' || code === 'verification_unavailable' ? code : 'failed'}`));
  };

  const open = (afterPermission = false) => {
    setError('');
    setPhase('shaking');
    triggerTelegramImpact('light');
    const startedAt = Date.now();

    PromoService.openDailyBox()
      .then((result) => {
        // The box finishes its shake first.
        window.setTimeout(() => {
          setPrize(result.prize);
          setPhase('opened');
          setDailyBox(result);
          triggerTelegramNotification('success');
          track('daily_box', { action: 'opened', type: result.prize.type, value: result.prize.value });
          afterOpen?.();
        }, Math.max(SHAKE_MS - (Date.now() - startedAt), 0));
      })
      .catch((reason) => {
        const code = isApiError(reason) ? reason.details.find((detail) => detail.path === 'code')?.message : undefined;

        if (code === 'already_opened') {
          setPhase('idle');
          void refreshDailyBox();
          return;
        }

        // The box is for players the bot may write to: Telegram's own
        // question, asked right here; with "yes" the box opens at once.
        if (code === 'bot_not_allowed' && !afterPermission && typeof getTelegramWebApp()?.requestWriteAccess === 'function') {
          setPhase('idle');
          requestWriteAccess((allowed) => {
            track('write_access', { allowed, from: 'daily_box' });
            if (allowed) open(true);
            else fail('bot_not_allowed');
          });
          return;
        }

        fail(code);
      });
  };

  const lastPrize = prize ?? (!available && box.last ? { type: box.last.type, value: box.last.value } : null);
  const wager = lastPrize && box.wager_multiplier > 0 ? lastPrize.value * box.wager_multiplier : 0;

  const opened = phase === 'opened' || !available;
  const topPrize = box.prizes.reduce((max, item) => Math.max(max, item.value), 0);

  return (
    <section id="daily-box" className="flex flex-col gap-3" aria-labelledby="daily-box-title">
      <div className={cn('daily-box-card', opened && 'opened')}>
        <div className="relative flex items-center justify-between gap-3">
          <span className="daily-box-kicker">
            <Gift className="h-3.5 w-3.5" aria-hidden="true" />
            {t('daily_box.kicker')}
          </span>
          {topPrize > 0 ? <span className="daily-box-top">{t('daily_box.up_to', { amount: money(topPrize) })}</span> : null}
        </div>

        {/* The stage: light behind the box, the box, and the prize rising
            out of it once it is open. */}
        <div className={cn('daily-box-stage', phase === 'shaking' && 'shaking', opened && 'open')} aria-hidden="true">
          <span className="daily-box-rays" />
          <span className="daily-box-spark s1" />
          <span className="daily-box-spark s2" />
          <span className="daily-box-spark s3" />
          {/* Wide enough for the lid put down beside the box: Safari cuts an SVG at its frame (and at the frame of its shadow filter) whatever the overflow says. */}
          <svg className="daily-box-figure" viewBox="-60 0 240 120" width="256" height="128">
            <defs>
              <linearGradient id="daily-box-body" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffbe4d" />
                <stop offset="1" stopColor="#d27c14" />
              </linearGradient>
              <linearGradient id="daily-box-lid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffd67a" />
                <stop offset="1" stopColor="#f0a02a" />
              </linearGradient>
              <linearGradient id="daily-box-ribbon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7be89c" />
                <stop offset="1" stopColor="#3fb866" />
              </linearGradient>
              <linearGradient id="daily-box-inside" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#4a2804" />
                <stop offset="1" stopColor="#8a4f0c" />
              </linearGradient>
              <linearGradient id="daily-box-beam" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="#fff2c4" stopOpacity="0.75" />
                <stop offset="1" stopColor="#fff2c4" stopOpacity="0" />
              </linearGradient>
            </defs>
            <ellipse cx="60" cy="108" rx="42" ry="6" fill="rgba(0,0,0,0.35)" />
            {/* The box, seen a little from above: its far wall shows over the
                near one when the lid is off, with the light that comes out. */}
            <g className="daily-box-base">
              <rect x="25" y="53" width="70" height="17" rx="4" fill="url(#daily-box-inside)" />
              <polygon className="daily-box-beam" points="32,62 88,62 104,-6 16,-6" fill="url(#daily-box-beam)" />
              <ellipse className="daily-box-inner-light" cx="60" cy="61" rx="36" ry="8" fill="#fff2c4" />
              <rect x="22" y="62" width="76" height="44" rx="5" fill="url(#daily-box-body)" />
              <rect x="22" y="62" width="76" height="5" rx="2.5" fill="#ffdc8c" />
              <rect x="54" y="62" width="12" height="44" fill="url(#daily-box-ribbon)" />
              <rect x="22" y="98" width="76" height="8" rx="4" fill="rgba(0,0,0,0.1)" />
            </g>
            {/* The lid: on the box, or - once it is open - put down beside it,
                leaning on its side. */}
            <g className="daily-box-lid">
              <rect x="16" y="44" width="88" height="22" rx="5" fill="url(#daily-box-lid)" />
              <rect x="16" y="60" width="88" height="6" rx="3" fill="rgba(0,0,0,0.12)" />
              <rect x="54" y="44" width="12" height="22" fill="url(#daily-box-ribbon)" />
              <path d="M60 44 C46 24 30 30 38 42 C42 47 52 46 60 44 Z" fill="url(#daily-box-ribbon)" />
              <path d="M60 44 C74 24 90 30 82 42 C78 47 68 46 60 44 Z" fill="url(#daily-box-ribbon)" />
              <circle cx="60" cy="43" r="5" fill="#2f9a52" />
            </g>
          </svg>
          {lastPrize ? <span className={cn('daily-box-prize', phase === 'opened' && 'fresh')}>+{money(lastPrize.value)}</span> : null}
        </div>

        <div className="relative flex flex-col items-center gap-1 text-center">
          <h2
            id="daily-box-title"
            className={lastPrize
              ? 'text-sm font-semibold uppercase tracking-[0.06em] text-[#ffd58a]'
              : 'text-[22px] font-bold leading-tight text-white'}
          >
            {t('daily_box.title')}
          </h2>
          <p className="text-sm leading-5 text-[var(--color-text)]">
            {lastPrize
              ? (wager > 0 ? t('daily_box.prize_note', { wager: money(wager) }) : t('daily_box.prize_note_free'))
              : t('daily_box.subtitle')}
          </p>
        </div>

        {/* What may be inside, always in view; the one that came out is lit. */}
        <ul className="daily-box-chips" aria-label={t('daily_box.inside')}>
          {box.prizes.map((item) => (
            <li
              key={`${item.type}-${item.value}`}
              className={cn(
                item.value === topPrize && 'top',
                lastPrize && item.type === lastPrize.type && item.value === lastPrize.value && 'won'
              )}
            >
              {money(item.value)}
            </li>
          ))}
        </ul>

        {available ? (
          <button
            type="button"
            className="daily-box-open"
            disabled={phase === 'shaking'}
            onClick={() => open()}
          >
            {t(phase === 'shaking' ? 'daily_box.opening' : 'daily_box.open')}
          </button>
        ) : (
          <div className="daily-box-next" role="status">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('daily_box.next', { time: timeLeft?.text ?? '' })}</span>
          </div>
        )}

        {error ? <p className="daily-box-error" role="alert">{error}</p> : null}

        <button
          type="button"
          className="daily-box-inside-toggle"
          aria-expanded={showPrizes}
          onClick={() => setShowPrizes((current) => !current)}
        >
          {t('daily_box.chances')}
          <ChevronDown className={cn('h-4 w-4 transition-transform', showPrizes && 'rotate-180')} aria-hidden="true" />
        </button>
        {showPrizes ? (
          <ul className="daily-box-inside">
            {box.prizes.map((item) => (
              <li key={`${item.type}-${item.value}`}>
                <span>{money(item.value)}</span>
                <span>{t('daily_box.chance', { chance: item.chance })}</span>
              </li>
            ))}
            {box.wager_multiplier > 0 ? (
              <li className="daily-box-terms">{t('daily_box.terms', { multiplier: box.wager_multiplier })}</li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
