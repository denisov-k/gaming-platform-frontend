import TasksList from "@/components/Tasks";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "react-i18next";
import { appMutedPanelClass, appSectionClass, appSubtitleClass, appTitleClass } from "@/ui/app-styles";
import { PageSection, PageView } from "@/ui/page-view";
import { ShadowContainer } from "@/ui/shadow-container";

export default function Index() {
  const { t } = useTranslation();
  const { checkAuth } = useAuth();

  const afterComplete = () => {
    void checkAuth();
  }

  return (
    <PageView id="promo-view">
      <PageSection variant="plain">
        <ShadowContainer>
        <div className={appSectionClass}>
        <span className={appTitleClass}>{t('promo.title')}</span>
        <div className={appMutedPanelClass}>
          <p className={appSubtitleClass}>{t('promo.subtitle')}</p>
        </div>
        <TasksList afterComplete={afterComplete} />
        </div>
        </ShadowContainer>
      </PageSection>
    </PageView>
  );
}
