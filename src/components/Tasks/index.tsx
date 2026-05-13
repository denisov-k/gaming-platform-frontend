import { useState, useEffect } from 'react';
import {ReactSVG} from "react-svg";
import Service from '@/services/Tasks.ts';
import { useTranslation } from 'react-i18next';

import xIcon from '@/assets/images/tasks/x.svg';
import telegramIcon from '@/assets/images/tasks/telegram.svg';
import instagramIcon from '@/assets/images/tasks/instagram.svg';
import youtubeIcon from '@/assets/images/tasks/youtube.svg';

import doneIcon from '@/assets/images/tasks/done.svg';
import type { TaskDto } from '@/services/Tasks.ts';
import { getTelegramWebApp } from '@/utils/telegram';
import { appAccentTextClass, appDenseTextClass, appEmptyStateClass } from '@/ui/app-styles';
// import coinIcon from '@/assets/images/tasks/coin.svg';
// import coinIcon from '@/assets/images/wallet/dollar.svg';

interface IconListType {
  [key: string]: string; // Allows any string as a key, with values of type 'any'
}

const icons: IconListType = {
  x: xIcon,
  telegram: telegramIcon,
  instagram: instagramIcon,
  youtube: youtubeIcon,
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
      {tasksList.map((task, index) => (
        <div className="flex items-center gap-3 rounded-3xl bg-[#082032] px-4 py-4 text-white" key={task.id}>
          <ReactSVG src={icons[task.type]} className="h-12 w-12 shrink-0" />

          <div className="min-w-0 flex-1">
            <div className={`truncate ${appAccentTextClass}`}>{task.name}</div>
            <div className="mt-1 flex items-center gap-1 text-sm text-[#ffd166]">
              <span className={appAccentTextClass}>$</span>
              <div>+ {task.reward}</div>
            </div>
          </div>
          {task.completed ? (
            <div className="flex h-11 min-w-[80px] px-3 items-center justify-center rounded-2xl bg-[#0d3553]">
              <ReactSVG
                src={doneIcon}
                className="h-5 w-5"
              />
            </div>
          ) : !tasksInProgress.includes(index) ? (
            <button className={`min-w-[80px] rounded-2xl bg-[#3b92bb] px-3 py-3 text-white transition hover:bg-[#4ea5cd] ${appDenseTextClass}`} type="button" onClick={() => startTask(index)}>
              {t('tasks.start')}
            </button>
          ) : (
            <button className={`min-w-[80px] rounded-2xl bg-[#ffd166] px-3 py-3 text-[#082032] transition hover:bg-[#ffe08d] ${appDenseTextClass}`} type="button" onClick={() => claimTask(index)}>
              {t('tasks.complete')}
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default TasksList;
