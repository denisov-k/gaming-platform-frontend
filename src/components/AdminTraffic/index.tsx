import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Copy } from 'lucide-react';

import { useAuth } from '@/hooks/use-auth';
import AdminService, { type TrafficReport, type TrafficTotals } from '@/services/Admin';
import { isApiError } from '@/services/ApiError';
import Config from '@/services/Config';
import { UserRole } from '@/types';
import {
  appEmptyStateClass,
  appHintTextClass,
  appInputBaseClass,
  appSectionClass,
  appSegmentButtonClassName,
  appSegmentedClass,
  appStatusSuccessClass,
  appStatusWarningClass,
  appTitleClass,
} from '@/ui/app-styles';

const PERIODS = [1, 7, 30, 90];
// Same rule as the backend (parseStartParam): letters, digits, "-" and "_".
const TAG_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

const formatMoney = (value: number) => `${value.toFixed(2)} $`;

// The link a traffic source should lead to. A tag of digits only (or "x" and
// digits) would be read as an invite, so it gets the leading "_".
function buildLink(baseUrl: string, tag: string) {
  const startParam = /^x?\d+$/.test(tag) ? `_${tag}` : tag;
  return `${baseUrl}?startapp=${startParam.toLowerCase()}`;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-[var(--color-muted)]">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
}

function SourceCard({ title, row }: { title: string; row: TrafficTotals }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-2.5 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3 text-sm">
      <span className="break-all font-semibold text-white">{title}</span>
      <div className="grid grid-cols-3 gap-x-3 gap-y-2">
        <Metric label={t('admin.traffic.signups')} value={String(row.signups)} />
        <Metric label={t('admin.traffic.players')} value={String(row.players)} />
        <Metric label={t('admin.traffic.depositors')} value={`${row.depositors} · ${row.deposit_percent}%`} />
        <Metric label={t('admin.traffic.deposited')} value={formatMoney(row.deposited)} />
        <Metric label={t('admin.traffic.withdrawn')} value={formatMoney(row.withdrawn)} />
        <Metric label={t('admin.traffic.net_deposits')} value={formatMoney(row.net_deposits)} />
        <Metric label={t('admin.traffic.wagered')} value={formatMoney(row.wagered)} />
        <Metric label={t('admin.traffic.game_revenue')} value={formatMoney(row.game_revenue)} />
        {row.deposited_per_signup !== undefined ? (
          <Metric label={t('admin.traffic.deposited_per_signup')} value={formatMoney(row.deposited_per_signup)} />
        ) : null}
      </div>
    </div>
  );
}

export default function AdminTraffic() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.Admin;

  const [days, setDays] = useState(30);
  const [report, setReport] = useState<TrafficReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'warning'; text: string } | null>(null);
  const [tag, setTag] = useState('');

  const load = useCallback(async (nextDays: number) => {
    setIsLoading(true);

    try {
      setReport(await AdminService.trafficStats(nextDays));
    } catch (error) {
      setMessage({ tone: 'warning', text: isApiError(error) ? error.message : t('admin.traffic.load_failed') });
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (isAdmin) {
      void load(days);
    }
  }, [isAdmin, days, load]);

  const baseUrl = Config.data?.api.telegram.twaURL ?? '';
  const trimmedTag = tag.trim();
  const isTagValid = TAG_PATTERN.test(trimmedTag);
  const link = useMemo(
    () => (isTagValid && baseUrl ? buildLink(baseUrl, trimmedTag) : ''),
    [baseUrl, isTagValid, trimmedTag]
  );

  const sourceTitle = (source: string) => {
    if (source === '(none)') return t('admin.traffic.source_none');
    if (source === '(referral)') return t('admin.traffic.source_referral');
    return source;
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setMessage({ tone: 'success', text: t('admin.traffic.link_copied') });
    } catch {
      setMessage({ tone: 'warning', text: t('admin.traffic.link_copy_failed') });
    }
  };

  // The withdrawals section above already tells a non-admin the page is closed.
  if (!isAdmin) {
    return null;
  }

  return (
    <div className={appSectionClass}>
      <span className={appTitleClass}>{t('admin.traffic.title')}</span>
      <p className={appHintTextClass}>{t('admin.traffic.hint')}</p>

      <div className="flex flex-col gap-2">
        <input
          className={appInputBaseClass}
          value={tag}
          maxLength={64}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder={t('admin.traffic.tag_placeholder')}
          onChange={(event) => {
            setMessage(null);
            setTag(event.target.value);
          }}
        />
        {trimmedTag && !isTagValid ? (
          <p className={appHintTextClass}>{t('admin.traffic.tag_invalid')}</p>
        ) : null}
        {link ? (
          <button
            type="button"
            className="flex items-center justify-between gap-3 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-3 text-left text-sm text-[var(--color-text)]"
            onClick={() => void copyLink()}
          >
            <span className="break-all">{link}</span>
            <Copy className="h-5 w-5 shrink-0 text-white" />
          </button>
        ) : null}
      </div>

      <div className={`${appSegmentedClass} grid-cols-4`}>
        {PERIODS.map((period) => (
          <button
            key={period}
            type="button"
            className={appSegmentButtonClassName(days === period)}
            onClick={() => {
              setMessage(null);
              setDays(period);
            }}
          >
            <span className="whitespace-nowrap">{t('admin.traffic.period', { count: period })}</span>
          </button>
        ))}
      </div>

      {message ? (
        <div className={message.tone === 'success' ? appStatusSuccessClass : appStatusWarningClass}>{message.text}</div>
      ) : null}

      {!report ? (
        <div className={appEmptyStateClass}>{isLoading ? t('admin.traffic.loading') : t('admin.traffic.empty')}</div>
      ) : report.sources.length === 0 ? (
        <div className={appEmptyStateClass}>{t('admin.traffic.empty')}</div>
      ) : (
        <div className={`flex flex-col gap-2.5 ${isLoading ? 'opacity-60' : ''}`}>
          <SourceCard title={t('admin.traffic.total')} row={report.total} />
          {report.sources.map((row) => (
            <SourceCard key={row.source} title={sourceTitle(row.source)} row={row} />
          ))}
        </div>
      )}
    </div>
  );
}
