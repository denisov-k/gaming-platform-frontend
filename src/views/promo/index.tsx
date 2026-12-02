import { useSearchParams } from "react-router-dom";
import { Gift, ListChecks, Trophy } from "lucide-react";
import DailyBox from "@/components/DailyBox";
import Raffle from "@/components/Raffle";
import TasksList from "@/components/Tasks";
import { AppLoader } from "@/components/AppLoader";
import { useAuth } from "@/hooks/use-auth";
import { useDailyBox } from "@/hooks/use-daily-box";
import { useTranslation } from "react-i18next";
import { track } from "@/utils/analytics";
import { appContentWidthClass, appSubtitleClass, appTitleClass } from "@/ui/app-styles";
import { FeatureTabs, type FeatureTabItem } from "@/ui/feature-tabs";
import { PageView } from "@/ui/page-view";

type PromoTab = 'box' | 'raffle' | 'tasks';

// Promo, in three tabs - the same ones as the wallet's and the friends'
// sections have: the box of the day, the weekly prize draw for inviting
// friends, and the tasks that pay a small bonus. One at a time: in one column
// the box filled the first screen and the rest was a scroll away. The
// section opens on the box; a link may name another tab ("?tab=raffle": the
// bot's messages about the draw do).
export default function Index() {
  const { t } = useTranslation();
  const { user, checkAuth } = useAuth();
  const dailyBox = useDailyBox(user?.id);
  const [searchParams] = useSearchParams();

  const afterComplete = () => {
    void checkAuth();
  }

  // While the box is off there is no tab for it.
  const hasBox = dailyBox ? dailyBox.enabled : true;
  const tabs: Array<FeatureTabItem & { key: PromoTab }> = [
    {
      key: 'box',
      title: t('promo.tabs.box'),
      // Today's box is still closed: a green dot on its tab.
      icon: (
        <>
          <Gift />
          {dailyBox?.available ? (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#57d37a]" aria-hidden="true" />
          ) : null}
        </>
      ),
      content: <DailyBox afterOpen={afterComplete} />,
      isAvailable: hasBox,
    },
    {
      key: 'raffle',
      title: t('promo.tabs.raffle'),
      icon: <Trophy />,
      content: <Raffle />,
      isAvailable: true,
    },
    {
      key: 'tasks',
      title: t('promo.tabs.tasks'),
      icon: <ListChecks />,
      content: (
        <section className="flex flex-col gap-3" aria-labelledby="promo-tasks-title">
          <div className="flex flex-col gap-1 px-1">
            <h2 id="promo-tasks-title" className={appTitleClass}>{t('promo.title')}</h2>
            <p className={appSubtitleClass}>{t('promo.subtitle')}</p>
          </div>
          <TasksList afterComplete={afterComplete} />
        </section>
      ),
      isAvailable: true,
    },
  ];
  const shown = tabs.filter((tab) => tab.isAvailable);
  const asked = shown.findIndex((tab) => tab.key === searchParams.get('tab'));
  const first = Math.max(asked, 0);

  return (
    <PageView id="promo-view" fullHeight>
      <div id="promo" className="flex h-full min-h-0 w-full flex-1 flex-col">
        <FeatureTabs
          // Opened again from a link that names a tab: on that tab.
          key={`${first}-${shown.length}`}
          items={shown.map((tab) => ({
            ...tab,
            content: <div className={`${appContentWidthClass} mx-auto w-full pb-4 text-white`}>{tab.content}</div>,
          }))}
          fallback={<AppLoader />}
          defaultIndex={first}
          onClick={(index) => track('tab_view', { tab: `promo_${shown[index]?.key}` })}
        />
      </div>
    </PageView>
  );
}
