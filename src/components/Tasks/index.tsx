import { useState, useEffect } from 'react';
import { Check, Instagram, Send, Twitter, Youtube } from 'lucide-react';
import { cn } from '@/lib/utils';
import Service from '@/services/Tasks.ts';
import { useTranslation } from 'react-i18next';
import type { TaskDto } from '@/services/Tasks.ts';
import { getTelegramWebApp } from '@/utils/telegram';
import {
  appAccentTextClass,
  appDenseTextClass,
  appEmptyStateClass,
  appOutlineButtonClassName,
  appPrimaryButtonClassName,
} from '@/ui/app-styles';
// import coinIcon from '@/assets/images/tasks/coin.svg';
// import coinIcon from '@/assets/images/wallet/dollar.svg';

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  x: Twitter,
  telegram: Send,
  instagram: Instagram,
  youtube: Youtube,
};

interface MyComponentProps {
  afterComplete: (id: number) => void;
}

const TasksList = ({ afterComplete }: MyComponentProps) => {
  const [tasksInProgress, setTasksInProgress] = useState<number[]>([]);
  const [tasksList, setTasksList] = useState<TaskDto[]>([]);
  const { t } = useTranslation();
  const telegramWebApp = getTelegramWebApp();

  useEffect( () => {
    const fetchData = async () => {
      const tasks = await Service.getList();
      setTasksList(tasks);
    };

    fetchData();
  }, []); // Empty dependency array ensures this runs only once on mount

  const startTask = (index: number) => {
    setTimeout(() => {
      setTasksInProgress((current) => [...current, index]);
    }, 1000);

    telegramWebApp?.openLink(tasksList[index].link);
  };

  const claimTask = (index: number) => {
    const taskId = tasksList[index].id;

    Service.complete(taskId).then(() => {
      const updatedTasks = [...tasksList];
      updatedTasks[index].completed = true;
      setTasksList(updatedTasks);

      telegramWebApp?.HapticFeedback?.notificationOccurred("success");
      afterComplete(index);
    });
  };

  return (
    <div id="tasks-list" className="flex flex-col gap-3">
      {!tasksList.length ? <div className={appEmptyStateClass}>{t('tasks.empty')}</div> : null}
      {tasksList.map((task, index) => {
        const TaskIcon = icons[task.type] || Send;

        return (
        <div
          className="flex items-center gap-3 rounded-3xl border border-[rgba(125,184,211,0.16)] bg-[linear-gradient(180deg,rgba(17,40,57,0.96),rgba(10,25,37,0.98))] px-4 py-4 text-white shadow-[0_14px_30px_rgba(0,0,0,0.18)]"
          key={task.id}
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0d3553] text-[#9cc8de]">
            <TaskIcon className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className={`truncate ${appAccentTextClass}`}>{task.name}</div>
            <div className="mt-1 flex items-center gap-1 text-sm text-[#ffd166]">
              <span className={appAccentTextClass}>$</span>
              <div>+ {task.reward}</div>
            </div>
          </div>
          {task.completed ? (
            <div className="flex h-11 min-w-[80px] px-3 items-center justify-center rounded-2xl bg-[#0d3553]">
              <Check className="h-5 w-5 text-[#9cc8de]" />
            </div>
          ) : !tasksInProgress.includes(index) ? (
            <button
              className={cn(appPrimaryButtonClassName("min-w-[96px] px-3"), appDenseTextClass)}
              type="button"
              onClick={() => startTask(index)}
            >
              {t('tasks.start')}
            </button>
          ) : (
            <button
              className={cn(appOutlineButtonClassName("min-w-[96px] px-3"), appDenseTextClass)}
              type="button"
              onClick={() => claimTask(index)}
            >
              {t('tasks.complete')}
            </button>
          )}
        </div>
        );
      })}
    </div>
  );
};

export default TasksList;
