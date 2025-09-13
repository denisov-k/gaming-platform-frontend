import ServiceTransport from './Transport';

const transport = new ServiceTransport();

const getTasks = async () =>
  await transport.request('/tasks/list')
    .then(res => res.data);

const completeTask = (taskId: number) =>
  transport.request('/tasks/complete', { task_id: taskId }, 'post')
    .then(res => res.data);

const refsApi = { getTasks, completeTask };

export default refsApi;
