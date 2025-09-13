import './index.css';
import * as React from "react";
import {useEffect, useState} from "react";

import Service from '@/services/Games.ts';

interface GameProps {
  id: number;
}

const Game: React.FC<GameProps> = ({ id }) => {
  const [link, setLink] = useState<any>([]);

  useEffect( () => {
    const fetchData = async () => {
      const link = await Service.getLink(id);
      setLink(link);
    };

    fetchData();
  }, []); // Empty dependency array ensures this runs only once on mount


  return (
    <iframe id="game" src={link}></iframe>
  );
}

export default Game;
