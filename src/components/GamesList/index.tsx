import { useState, useEffect } from 'react';

import { useTranslation } from 'react-i18next';
import './index.css';
import {useNavigate} from "react-router-dom";

import Service from '@/services/Games.ts';


const GamesList = () => {
  const navigate = useNavigate();

  const [gamesList, setGamesList] = useState<any>([]);
  const { t } = useTranslation();

  useEffect( () => {
    const fetchData = async () => {
      const list = await Service.getList();
      setGamesList(list);
    };

    fetchData();
  }, []); // Empty dependency array ensures this runs only once on mount

  const startGame = function (id: number) {
    navigate({ pathname: 'game', search: '?id=' + id });
  }

  return (
    <div id="games-list">
      {gamesList.map((game: any, index: number) => (
        <div className="item" key={index}>
          <div className="preview">
            <img src={game.preview}  alt={game.name}/>
          </div>
          <div className="captions">
            <div>{game.name}</div>
          </div>
          <div className="button start" onClick={() => startGame(game.id)}>
            {t('tasks.start')}
          </div>
        </div>
      ))}
    </div>
  );
};

export default GamesList;
