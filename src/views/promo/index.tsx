import Raffle from "@/components/Raffle";
import TasksList from "@/components/Tasks";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "react-i18next";
import { appSubtitleClass, appTitleClass } from "@/ui/app-styles";
import { PageSection, PageView } from "@/ui/page-view";

// Promo: the weekly prize draw for inviting friends, then the tasks that pay
// a small bonus.
export default function Index() {
  const { t } = useTranslation();
  const { checkAuth } = useAuth();

  const afterComplete = () => {
    void checkAuth();
  }

  return (
    <PageView id="promo-view">
      <PageSection variant="plain">
        <div className="flex flex-col gap-6 pb-4">
          <Raffle />

          <section className="flex flex-col gap-3" aria-labelledby="promo-tasks-title">
            <div className="flex flex-col gap-1 px-1">
              <h2 id="promo-tasks-title" className={appTitleClass}>{t('promo.title')}</h2>
              <p className={appSubtitleClass}>{t('promo.subtitle')}</p>
            </div>
            <TasksList afterComplete={afterComplete} />
          </section>
        </div>
      </PageSection>
    </PageView>
  );
}
