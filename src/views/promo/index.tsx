import TasksList from "@/components/Tasks";
import { useAuth } from "@/hooks/use-auth";

export default function Index() {
  const { checkAuth } = useAuth();

  const afterComplete = () => {
    void checkAuth();
  }

  return (
    <div id='promo-view' className="w-full">
      <TasksList afterComplete={afterComplete}></TasksList>
    </div>
  );
}
