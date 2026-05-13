import ServiceTransport from './Transport';
import { normalizeGames } from './normalizers';

const transport = new ServiceTransport();

export interface GameDto {
  id: number;
  name: string;
  description: string;
  preview: string;
}

export interface GameLinkResponse {
  link: string;
  token: string;
}

const getList = async (): Promise<GameDto[]> =>
  transport.request('/games/list').then(res => normalizeGames(res.data));

const getLink = (id: number): Promise<GameLinkResponse> =>
  transport.request('/games/link', { id }, 'get')
    .then(res => res.data as GameLinkResponse);

const gamesService = { getList, getLink };

export default gamesService;
