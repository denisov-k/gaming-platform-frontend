import ServiceTransport from './Transport';

const transport = new ServiceTransport();

export interface TaskDto {
  id: number;
  link: string;
  completed: boolean;
  type: string;
  reward: number;
  name: string;
}

const getList = async (): Promise<TaskDto[]> =>
  transport.request('/tasks/list')
    .then(res => res.data);

const complete = (taskId: number): Promise<unknown> =>
  transport.request('/tasks/complete', { task_id: taskId }, 'post')
    .then(res => res.data);

const tasksService = { getList, complete };

export default tasksService;
