import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/hooks/use-auth';
import AdminService, { type AnalyticsReport } from '@/services/Admin';
import { isApiError } from '@/services/ApiError';
import { UserRole } from '@/types';
import {
  appEmptyStateClass,
  appHintTextClass,
  appSectionClass,
  appSegmentButtonClassName,
  appSegmentedClass,
  appStatusWarningClass,
  appTitleClass,
} from '@/ui/app-styles';

const PERIODS = [7, 30, 90];

const money = (value: number) => `${value.toFixed(2)} $`;
const shortDay = (day: string) => day.slice(5).split('-').reverse().join('.');

function Card({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3 py-2.5" title={hint}>
      <span className="text-xs text-[var(--color-muted)]">{label}</span>
      <span className="text-lg font-semibold tabular-nums text-white">{value}</span>
    </div>
  );
}

function Block({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      {hint ? <p className={appHintTextClass}>{hint}</p> : null}
      {children}
    </section>
  );
}

// A small table that scrolls sideways on a phone instead of squeezing.
function Table({ head, rows }: { head: string[]; rows: Array<Array<string | number>> }) {
  return (
    <div className="overflow-x-auto rounded-[10px] bg-[rgba(24,26,30,0.98)]">
      <table className="w-full min-w-max text-left text-xs">
        <thead>
          <tr className="text-[var(--color-muted)]">
            {head.map((cell, index) => (
              <th key={index} className={`px-3 py-2 font-medium ${index ? 'text-right' : ''}`}>{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums text-[var(--color-text)]">
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-[rgba(255,255,255,0.05)]">
              {row.map((cell, index) => (
                <td key={index} className={`px-3 py-1.5 ${index ? 'text-right' : 'text-white'}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Product analytics: activity, returns, the way to the first deposit, money
// by day, the bot's messages and every event. Admins only.
export default function AdminAnalytics() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.Admin;

  const [days, setDays] = useState(30);
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (nextDays: number) => {
    setIsLoading(true);
    setError('');
    try {
      setReport(await AdminService.analytics(nextDays));
    } catch (loadError) {
      setError(isApiError(loadError) ? loadError.message : t('admin.analytics.load_failed'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (isAdmin) void load(days);
  }, [isAdmin, days, load]);

  // Activity and money side by side, the latest day first.
  const dailyRows = useMemo(() => {
    if (!report) return [];
    const moneyByDay = new Map(report.money.daily.map((row) => [row.day, row]));
    return [...report.activity.daily].reverse().map((row) => {
      const day = moneyByDay.get(row.day);
      return [
        shortDay(row.day),
        row.dau,
        row.signups,
        day ? day.depositors : 0,
        money(day?.deposited ?? 0),
        money(day?.withdrawn ?? 0),
        money(day?.game_revenue ?? 0),
      ];
    });
  }, [report]);

  if (!isAdmin) return null;

  return (
    <div className={appSectionClass}>
      <span className={appTitleClass}>{t('admin.analytics.title')}</span>
      <p className={appHintTextClass}>{t('admin.analytics.hint')}</p>

      <div className={`${appSegmentedClass} grid-cols-3`}>
        {PERIODS.map((period) => (
          <button
            key={period}
            type="button"
            className={appSegmentButtonClassName(days === period)}
            onClick={() => setDays(period)}
          >
            {t('admin.analytics.period', { days: period })}
          </button>
        ))}
      </div>

      {error ? <div className={appStatusWarningClass}>{error}</div> : null}
      {!report && isLoading ? <div className={appEmptyStateClass}>{t('admin.analytics.loading')}</div> : null}

      {report ? (
        <div className={`flex flex-col gap-5 ${isLoading ? 'opacity-60' : ''}`}>
          <Block title={t('admin.analytics.activity')} hint={t('admin.analytics.activity_hint')}>
            <div className="grid grid-cols-3 gap-2">
              <Card label="DAU" value={String(report.activity.dau)} />
              <Card label="WAU" value={String(report.activity.wau)} />
              <Card label="MAU" value={String(report.activity.mau)} />
              <Card label={t('admin.analytics.stickiness')} value={`${report.activity.stickiness}%`} hint={t('admin.analytics.stickiness_hint')} />
              <Card label={t('admin.analytics.day1')} value={`${report.retention.day1}%`} />
              <Card label={t('admin.analytics.day7')} value={`${report.retention.day7}%`} />
            </div>
          </Block>

          <Block title={t('admin.analytics.funnel')} hint={t('admin.analytics.funnel_hint', { days: report.days })}>
            <div className="flex flex-col gap-1.5">
              {report.funnel.map((step) => (
                <div key={step.step} className="flex flex-col gap-1 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3 py-2">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="text-[var(--color-text)]">{t(`admin.analytics.steps.${step.step}`)}</span>
                    <span className="tabular-nums text-white">{step.users} · {step.percent}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[rgba(255,255,255,0.06)]">
                    <div className="h-full rounded-full bg-[var(--color-primary)]" style={{ width: `${Math.min(step.percent, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Block>

          <Block title={t('admin.analytics.money')}>
            <div className="grid grid-cols-2 gap-2">
              <Card label={t('admin.analytics.deposited')} value={money(report.money.totals.deposited)} />
              <Card label={t('admin.analytics.withdrawn')} value={money(report.money.totals.withdrawn)} />
              <Card label={t('admin.analytics.wagered')} value={money(report.money.totals.wagered)} />
              <Card label={t('admin.analytics.game_revenue')} value={money(report.money.totals.game_revenue)} hint={t('admin.analytics.game_revenue_hint')} />
            </div>
            {report.money.totals.prizes ? (
              <p className={appHintTextClass}>{t('admin.analytics.prizes', { value: money(report.money.totals.prizes) })}</p>
            ) : null}
          </Block>

          <Block title={t('admin.analytics.by_day')}>
            <Table
              head={[
                t('admin.analytics.day'), 'DAU', t('admin.analytics.signups'), t('admin.analytics.depositors'),
                t('admin.analytics.deposited'), t('admin.analytics.withdrawn'), t('admin.analytics.game_revenue'),
              ]}
              rows={dailyRows}
            />
          </Block>

          <Block title={t('admin.analytics.retention')} hint={t('admin.analytics.retention_hint')}>
            {report.retention.cohorts.length ? (
              <Table
                head={[t('admin.analytics.week'), t('admin.analytics.players'), '1', '2', '3', '4']}
                rows={[...report.retention.cohorts].reverse().map((row) => [
                  shortDay(row.week), row.size, `${row.w1}%`, `${row.w2}%`, `${row.w3}%`, `${row.w4}%`,
                ])}
              />
            ) : <div className={appEmptyStateClass}>{t('admin.analytics.empty')}</div>}
          </Block>

          <Block title={t('admin.analytics.bot')} hint={t('admin.analytics.bot_hint')}>
            {report.bot.length ? (
              <Table
                head={[t('admin.analytics.message'), t('admin.analytics.delivered'), t('admin.analytics.refused'), t('admin.analytics.opened')]}
                rows={report.bot.map((row) => [
                  t(`admin.analytics.messages.${row.key}`, { defaultValue: row.key }), row.delivered, row.refused, `${row.opened} · ${row.open_rate}%`,
                ])}
              />
            ) : <div className={appEmptyStateClass}>{t('admin.analytics.empty')}</div>}
          </Block>

          <Block title={t('admin.analytics.events')}>
            {report.events.length ? (
              <Table
                head={[t('admin.analytics.event'), t('admin.analytics.count'), t('admin.analytics.players')]}
                rows={report.events.map((row) => [`${row.name} (${row.source})`, row.count, row.users])}
              />
            ) : <div className={appEmptyStateClass}>{t('admin.analytics.empty')}</div>}
          </Block>
        </div>
      ) : null}
    </div>
  );
}
