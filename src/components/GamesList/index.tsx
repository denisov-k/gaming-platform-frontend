import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import {useNavigate} from "react-router-dom";

import Service from '@/services/Games.ts';
import { isApiError } from '@/services/ApiError';

import crashIcon from '@/assets/images/games/crash.jpg';
import capsIcon from '@/assets/images/games/caps.png';
import ticTacToeIcon from '@/assets/images/games/tic-tac-toe.webp';
import auctionIcon from '@/assets/images/games/auction.webp';
import playIcon from "@/assets/images/games/play.svg";
import {ReactSVG} from "react-svg";
import type { GameDto } from "@/services/Games.ts";

const gameIconsById: Record<number, string> = {
  1: crashIcon,
  2: auctionIcon,
  3: ticTacToeIcon,
  4: capsIcon,
};


const GamesList = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [gamesList, setGamesList] = useState<GameDto[]>([]);
  const [loadError, setLoadError] = useState('');

  useEffect( () => {
    const fetchData = async () => {
      try {
        setLoadError('');
        const list = await Service.getList();
        setGamesList(list);
      } catch (error) {
        console.error('Failed to load games list:', error);
        setLoadError(isApiError(error) ? error.message : t('games.errors.load_failed'));
      }
    };

    void fetchData();
  }, [t]);

  const startGame = function (id: number) {
    navigate({ pathname: 'game', search: '?id=' + id });
  }

  return (
    <div id="games-list" className="grid gap-4">
      {loadError ? <div className="bg-[#082032] p-4 text-sm text-[#f5c2c7]">{loadError}</div> : null}
      {gamesList.map((game) => (
        <button className="flex items-center gap-4 rounded-[28px] bg-[#082032] p-4 text-left text-white transition hover:bg-[#0d2c46]" key={game.id} type="button" onClick={() => startGame(game.id)}>
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl">
            <img className="h-full w-full object-cover" src={gameIconsById[game.id] || crashIcon}  alt={game.name}/>
          </div>
          <div className="min-w-0 flex-1">
            <span className="block truncate text-lg font-semibold">{game.name}</span>
            <span className="mt-1 block text-sm text-[#9cc8de]">{game.description}</span>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#3b92bb]">
            <ReactSVG
              src={playIcon}
              className="h-4 w-4"
            />
          </div>
        </button>
      ))}
    </div>
  );
};

export default GamesList;
