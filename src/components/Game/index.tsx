import './index.css';
import { FC } from "react";
import {useEffect, useState} from "react";

import { useAuth } from "@/hooks/use-auth";

import Service from '@/services/Games.ts';

interface GameProps {
  id: number;
}

const Game: FC<GameProps> = ({ id }) => {
  const [link, setLink] = useState<string>("");
  const { user } = useAuth();

  useEffect( () => {
    const fetchData = async () => {
      const link = await Service.getLink(id);
      setLink(link + '?token=' + user?.token);
    };

    fetchData();
  }, []); // Empty dependency array ensures this runs only once on mount


  return (
    <iframe id="game" src={link}></iframe>
  );
}

export default Game;
