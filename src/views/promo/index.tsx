import TasksList from "@/components/Tasks";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "react-i18next";
import { appContentWidthClass, appKickerClass, appMutedPanelClass, appPageInsetClass, appSubtitleClass, appTitleClass } from "@/ui/app-styles";

export default function Index() {
  const { t } = useTranslation();
  const { checkAuth } = useAuth();

  const afterComplete = () => {
    void checkAuth();
  }

  return (
    <div id='promo-view' className={appPageInsetClass}>
      <div className={`${appContentWidthClass} flex flex-col gap-4 py-4 text-white`}>
        <div className="flex flex-col gap-1">
          <span className={appKickerClass}>{t('promo.kicker')}</span>
          <span className={appTitleClass}>{t('promo.title')}</span>
        </div>
        <div className={appMutedPanelClass}>
          <p className={appSubtitleClass}>{t('promo.subtitle')}</p>
        </div>
        <TasksList afterComplete={afterComplete}></TasksList>
      </div>
    </div>
  );
}
