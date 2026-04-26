import TasksList from "@/components/Tasks";
import { useAuth } from "@/hooks/use-auth";
import { appMutedPanelClass, appSectionClass, appTitleClass } from "@/ui/app-styles";

export default function Index() {
  const { checkAuth } = useAuth();

  const afterComplete = () => {
    void checkAuth();
  }

  return (
    <div id='promo-view' className={appSectionClass}>
      <span className={appTitleClass}>Promo tasks</span>
      <div className={appMutedPanelClass}>
        <p className="text-sm leading-6 text-[#d8eff9]">Complete social and community tasks to earn extra balance on your account.</p>
      </div>
      <TasksList afterComplete={afterComplete}></TasksList>
    </div>
  );
}
