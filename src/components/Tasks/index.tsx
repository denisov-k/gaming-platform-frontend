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
          className="flex items-center gap-3 rounded-[10px] border border-[rgba(0,0,0,0.82)] bg-[rgba(28,31,35,0.96)] px-3.5 py-2.5 text-white"
          key={task.id}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[rgba(0,0,0,0.82)] bg-[rgba(24,26,30,0.98)] text-[var(--color-primary)]">
            <TaskIcon className="h-4.5 w-4.5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className={`truncate ${appAccentTextClass}`}>{task.name}</div>
            <div className="mt-0.5 flex items-center gap-1 text-sm text-[var(--color-primary)]">
              <span className={appDenseTextClass}>$</span>
              <div>+ {task.reward}</div>
            </div>
          </div>
          {task.completed ? (
            <div className="flex h-10 min-w-[80px] px-3 items-center justify-center rounded-[8px] border border-[rgba(0,0,0,0.82)] bg-[rgba(24,26,30,0.98)]">
              <Check className="h-5 w-5 text-[var(--color-primary)]" />
            </div>
          ) : !tasksInProgress.includes(index) ? (
            <button
              className={cn(appPrimaryButtonClassName("min-w-[92px] px-3"), appDenseTextClass)}
              type="button"
              onClick={() => startTask(index)}
            >
              {t('tasks.start')}
            </button>
          ) : (
            <button
              className={cn(appOutlineButtonClassName("min-w-[92px] px-3"), appDenseTextClass)}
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
