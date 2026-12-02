import { useState, useEffect } from 'react';
import { Bell, Check, Instagram, Send, Twitter, Youtube } from 'lucide-react';
import { cn } from '@/lib/utils';
import Service from '@/services/Tasks.ts';
import { useTranslation } from 'react-i18next';
import type { TaskDto } from '@/services/Tasks.ts';
import { getTelegramWebApp } from '@/utils/telegram';
import Config from '@/services/Config';
import { isApiError } from '@/services/ApiError';
import { track } from '@/utils/analytics';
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
  bot_messages: Bell,
};

interface MyComponentProps {
  afterComplete: (id: number) => void;
}

// Task titles come from the interface language, not from the database
// (where they are stored once, in English). Unknown task types keep the
// stored name.
function getTaskTitle(task: TaskDto, t: (key: string, options?: Record<string, unknown>) => string) {
  switch (task.type) {
    case 'telegram':
    case 'youtube':
    case 'instagram':
    case 'x':
    case 'bot_messages':
      return t(`tasks.names.${task.type}`);
    default:
      return task.name;
  }
}

// "+0.25 $", "+0.10 $", "+1 $": cents in full, whole dollars without them.
function formatReward(reward: number) {
  return `+${Number(reward).toFixed(2).replace(/\.00$/, '')} $`;
}

// Error codes the server sends for task claims (controllers/Tasks).
const CLAIM_ERROR_CODES = ['not_subscribed', 'telegram_required', 'verification_unavailable', 'bot_not_allowed'];

const TasksList = ({ afterComplete }: MyComponentProps) => {
  const [tasksInProgress, setTasksInProgress] = useState<number[]>([]);
  const [tasksList, setTasksList] = useState<TaskDto[]>([]);
  const [claimErrors, setClaimErrors] = useState<Record<number, string>>({});
  const [claiming, setClaiming] = useState<number | null>(null);
  // "No tasks" is only true once the list has arrived.
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();
  const telegramWebApp = getTelegramWebApp();

  useEffect( () => {
    const fetchData = async () => {
      try {
        const tasks = await Service.getList();
        setTasksList(tasks);
      } catch (error) {
        console.error('Failed to load tasks:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []); // Empty dependency array ensures this runs only once on mount

  const startTask = (index: number) => {
    track('task_start', { type: tasksList[index]?.type });

    // Letting the bot write is Telegram's own question, asked right here;
    // with the answer "yes" the reward is claimed at once.
    if (tasksList[index]?.type === 'bot_messages') {
      const showClaim = () => setTasksInProgress((current) => [...current, index]);

      if (typeof telegramWebApp?.requestWriteAccess === 'function') {
        try {
          telegramWebApp.requestWriteAccess((allowed) => {
            track('write_access', { allowed: Boolean(allowed), from: 'task' });
            showClaim();
            if (allowed) claimTask(index);
          });
          return;
        } catch {
          // An old Telegram without the question: the bot's chat instead.
        }
      }

      // In the bot's chat "Start" does the same; then "Claim" here.
      const botLink = Config.data?.api.telegram.twaURL;
      if (botLink) telegramWebApp?.openTelegramLink(botLink);
      setTimeout(showClaim, 1000);
      return;
    }

    setTimeout(() => {
      setTasksInProgress((current) => [...current, index]);
    }, 1000);

    telegramWebApp?.openLink(tasksList[index].link);
  };

  const markCompleted = (taskId: number) => {
    setTasksList((current) => current.map((task) => (task.id === taskId ? { ...task, completed: true } : task)));
  };

  const claimTask = (index: number) => {
    const taskId = tasksList[index].id;

    setClaiming(taskId);
    setClaimErrors((current) => ({ ...current, [taskId]: '' }));

    Service.complete(taskId)
      .then(() => {
        markCompleted(taskId);
        telegramWebApp?.HapticFeedback?.notificationOccurred("success");
        afterComplete(index);
      })
      .catch((error) => {
        const code = isApiError(error) ? error.details.find((detail) => detail.path === 'code')?.message : undefined;

        if (code === 'already_completed') {
          markCompleted(taskId);
          return;
        }

        telegramWebApp?.HapticFeedback?.notificationOccurred("error");
        setClaimErrors((current) => ({
          ...current,
          [taskId]: t(`tasks.errors.${code && CLAIM_ERROR_CODES.includes(code) ? code : 'generic'}`),
        }));
      })
      .finally(() => setClaiming(null));
  };

  return (
    <div id="tasks-list" className="flex flex-col gap-3">
      {isLoading ? (
        <div className="flex justify-center py-6" role="status" aria-label={t('tasks.loading')}>
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[rgba(59,146,187,0.12)] border-t-[var(--color-primary)] border-r-[var(--color-primary)]" />
        </div>
      ) : null}
      {!isLoading && !tasksList.length ? <div className={appEmptyStateClass}>{t('tasks.empty')}</div> : null}
      {tasksList.map((task, index) => {
        const TaskIcon = icons[task.type] || Send;

        return (
        <div key={task.id} className="flex flex-col gap-1.5">
        <div
          className="flex items-center gap-3 rounded-[10px] bg-[rgba(24,26,30,0.98)] px-3.5 py-2.5 text-white"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[rgba(59,146,187,0.12)] text-[var(--color-primary)]">
            <TaskIcon className="h-4.5 w-4.5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className={`line-clamp-2 break-words ${appAccentTextClass}`}>{getTaskTitle(task, t)}</div>
            <div className="mt-0.5 text-sm text-[var(--color-primary)]">{formatReward(task.reward)}</div>
          </div>
          {task.completed ? (
            <div className="flex h-10 min-w-[80px] px-3 items-center justify-center rounded-[8px] bg-[rgba(59,146,187,0.12)]">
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
              disabled={claiming === task.id}
              onClick={() => claimTask(index)}
            >
              {claiming === task.id ? t('tasks.checking') : t('tasks.complete')}
            </button>
          )}
        </div>
        {claimErrors[task.id] ? (
          <span className="px-1 text-xs leading-5 text-[var(--color-danger)]">{claimErrors[task.id]}</span>
        ) : null}
        </div>
        );
      })}
    </div>
  );
};

export default TasksList;
