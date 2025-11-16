import './index.css';
import { FC } from "react";
import {useEffect, useState, useRef} from "react";

import { useAuth } from "@/hooks/use-auth";

import Service from '@/services/Games.ts';
import WebApp from "@twa-dev/sdk";

interface GameProps {
  id: number;
}

const Game: FC<GameProps> = ({ id }) => {
  const [link, setLink] = useState<string>("");
  const ref = useRef(null);
  const { user } = useAuth();

  useEffect( () => {
    const fetchData = async () => {
      const link = await Service.getLink(id);
      setLink(link + '?token=' + user?.token + '&fullscreen=' + WebApp.isFullscreen);
    };

    if (user?.token)
      fetchData();
  }, [id, user?.token]); // Empty dependency array ensures this runs only once on mount

  useEffect(() => {
    const handler = function (event: MessageEvent) {
      if (event.type !== 'message')
        return;

      const value = event.data.value as string;
      let call;

      if (event.data.type === 'impactOccurred')
        call = WebApp.HapticFeedback.impactOccurred;
      else if (event.data.type === 'notificationOccurred')
        call = WebApp.HapticFeedback.notificationOccurred;

      if (call)
        { // @ts-ignore
          call(value);
        }
    }

    window.addEventListener("message", handler, false)

    // clean up
    return () => window.removeEventListener("message", handler)
  }, []) // empty array => run only once

  return (
    <iframe id="game" src={link} ref={ref}></iframe>
  );
}

export default Game;
