import TasksList from "@/components/Tasks";
import { useAuth } from "@/hooks/use-auth";
import { appKickerClass, appMutedPanelClass, appPageInsetClass, appSectionClass, appSubtitleClass, appTitleClass } from "@/ui/app-styles";

export default function Index() {
  const { checkAuth } = useAuth();

  const afterComplete = () => {
    void checkAuth();
  }

  return (
    <div id='promo-view' className={appPageInsetClass}>
      <div className={appSectionClass}>
      <div className="flex flex-col gap-1">
        <span className={appKickerClass}>Campaigns</span>
        <span className={appTitleClass}>Promo tasks</span>
      </div>
      <div className={appMutedPanelClass}>
        <p className={appSubtitleClass}>Complete social and community tasks to earn extra balance on your account.</p>
      </div>
      <TasksList afterComplete={afterComplete}></TasksList>
      </div>
    </div>
  );
}
