import { FC } from "react";
import {useEffect, useState, useRef} from "react";

import { useAuth } from "@/hooks/use-auth";

import Service from '@/services/Games.ts';
import { getTelegramWebApp } from "@/utils/telegram";
import { isApiError } from "@/services/ApiError";

interface GameProps {
  id: number;
}

type HapticEventType = 'impactOccurred' | 'notificationOccurred';
type HapticEventData = {
  type?: HapticEventType;
  value?: string;
};
type ImpactValue = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';
type NotificationValue = 'error' | 'success' | 'warning';

const Game: FC<GameProps> = ({ id }) => {
  const [link, setLink] = useState<string>("");
  const ref = useRef(null);
  const { user } = useAuth();
  const telegramWebApp = getTelegramWebApp();

  useEffect( () => {
    let isMounted = true;

    const fetchData = async () => {
      try {
        const response = await Service.getLink(id);

        if (!isMounted) {
          return;
        }

        setLink(response.link + '?token=' + response.token + '&fullscreen=' + Boolean(telegramWebApp?.isFullscreen));
      } catch (error) {
        if (!isMounted) {
          return;
        }

        if (isApiError(error) && error.status === 401) {
          return;
        }

        console.error('Failed to load game link:', error);
      }
    };

    if (user?.id)
      void fetchData();

    return () => {
      isMounted = false;
    };
  }, [id, telegramWebApp?.isFullscreen, user?.id]);

  useEffect(() => {
    const handler = function (event: MessageEvent) {
      if (event.type !== 'message')
        return;

      const data = event.data as HapticEventData;
      if (data.type === 'impactOccurred' && data.value) {
        telegramWebApp?.HapticFeedback?.impactOccurred(data.value as ImpactValue);
      } else if (data.type === 'notificationOccurred' && data.value) {
        telegramWebApp?.HapticFeedback?.notificationOccurred(data.value as NotificationValue);
      }
    }

    window.addEventListener("message", handler, false)

    return () => window.removeEventListener("message", handler)
  }, [telegramWebApp])

  return (
    <iframe className="h-full min-h-[calc(100vh-180px)] w-full border-0 bg-[#082032]" id="game" src={link} ref={ref}></iframe>
  );
}

export default Game;
