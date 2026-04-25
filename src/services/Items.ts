import ServiceTransport from './Transport';

export interface ItemDto {
  name: string;
  rarity: string;
  createdAt: string;
}

const transport = new ServiceTransport();

const getList = async (): Promise<ItemDto[]> =>
  transport.request('/items/list', {}, 'get').then((res) => res.data);

const itemsService = { getList };

export default itemsService;
