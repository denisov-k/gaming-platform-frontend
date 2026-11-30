import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import AdminAnalytics from '@/components/AdminAnalytics';
import AdminGiftMarket from '@/components/AdminGiftMarket';
import AdminStars from '@/components/AdminStars';
import AdminTraffic from '@/components/AdminTraffic';
import AdminWithdrawals from '@/components/AdminWithdrawals';
import { useAuth } from '@/hooks/use-auth';
import { UserRole } from '@/types';
import { cn } from '@/lib/utils';
import { PageView } from '@/ui/page-view';

// One section at a time; the open one is kept in the address (#stars), so a
// reload comes back to it.
const SECTIONS = [
  { key: 'withdrawals', Component: AdminWithdrawals },
  { key: 'stars', Component: AdminStars },
  { key: 'market', Component: AdminGiftMarket },
  { key: 'analytics', Component: AdminAnalytics },
  { key: 'traffic', Component: AdminTraffic },
] as const;

type SectionKey = (typeof SECTIONS)[number]['key'];

function sectionFromHash(): SectionKey {
  const hash = window.location.hash.replace('#', '');
  return (SECTIONS.find((section) => section.key === hash)?.key ?? 'withdrawals') as SectionKey;
}

export default function Index() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [active, setActive] = useState<SectionKey>(sectionFromHash);

  useEffect(() => {
    const onHash = () => setActive(sectionFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Not an admin: the withdrawals section says the page is closed.
  if (user?.role !== UserRole.Admin) {
    return (
      <PageView id="admin-view">
        <AdminWithdrawals />
      </PageView>
    );
  }

  const open = (key: SectionKey) => {
    setActive(key);
    window.history.replaceState(null, '', `#${key}`);
    window.scrollTo({ top: 0 });
  };

  const Current = SECTIONS.find((section) => section.key === active)?.Component ?? AdminWithdrawals;

  return (
    <PageView id="admin-view">
      <nav
        className="sticky top-0 z-10 -mx-4 mb-3 overflow-x-auto bg-[var(--color-background)] px-4 pb-2 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label={t('admin.sections.label')}
      >
        <div className="flex w-max gap-1.5 rounded-[10px] bg-[rgba(24,26,30,0.98)] p-1" role="tablist">
          {SECTIONS.map((section) => (
            <button
              key={section.key}
              type="button"
              role="tab"
              aria-selected={active === section.key}
              className={cn(
                'whitespace-nowrap rounded-[8px] px-3.5 py-2 text-sm font-semibold transition-colors',
                active === section.key
                  ? 'bg-[rgba(59,146,187,0.16)] text-[var(--color-primary)]'
                  : 'text-[var(--color-muted)] hover:bg-[rgba(59,146,187,0.08)]'
              )}
              onClick={() => open(section.key)}
            >
              {t(`admin.sections.${section.key}`)}
            </button>
          ))}
        </div>
      </nav>
      <div role="tabpanel">
        <Current />
      </div>
    </PageView>
  );
}
