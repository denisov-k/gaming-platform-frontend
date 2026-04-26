import { FC } from "react";
import {useEffect, useState, useRef} from "react";

import { useAuth } from "@/hooks/use-auth";

import Service from '@/services/Games.ts';
import WebApp from "@twa-dev/sdk";

interface GameProps {
  id: number;
}

type HapticEventType = 'impactOccurred' | 'notificationOccurred';
type HapticEventData = {
  type?: HapticEventType;
  value?: string;
};
type ImpactValue = Parameters<typeof WebApp.HapticFeedback.impactOccurred>[0];
type NotificationValue = Parameters<typeof WebApp.HapticFeedback.notificationOccurred>[0];

const Game: FC<GameProps> = ({ id }) => {
  const [link, setLink] = useState<string>("");
  const ref = useRef(null);
  const { user } = useAuth();

  useEffect( () => {
    const fetchData = async () => {
      const response = await Service.getLink(id);
      setLink(response.link + '?token=' + response.token + '&fullscreen=' + WebApp.isFullscreen);
    };

    if (user?.id)
      fetchData();
  }, [id, user?.id]);

  useEffect(() => {
    const handler = function (event: MessageEvent) {
      if (event.type !== 'message')
        return;

      const data = event.data as HapticEventData;
      if (data.type === 'impactOccurred' && data.value) {
        WebApp.HapticFeedback.impactOccurred(data.value as ImpactValue);
      } else if (data.type === 'notificationOccurred' && data.value) {
        WebApp.HapticFeedback.notificationOccurred(data.value as NotificationValue);
      }
    }

    window.addEventListener("message", handler, false)

    // clean up
    return () => window.removeEventListener("message", handler)
  }, []) // empty array => run only once

  return (
    <iframe className="h-full min-h-[calc(100vh-180px)] w-full rounded-[28px] border-0 bg-[#082032]" id="game" src={link} ref={ref}></iframe>
  );
}

export default Game;
