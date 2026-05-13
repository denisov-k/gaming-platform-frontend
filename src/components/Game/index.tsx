import { FC, lazy, Suspense } from "react";
import { useEffect, useState, useRef } from "react";
import { X } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";

import Service from '@/services/Games.ts';
import { getTelegramWebApp } from "@/utils/telegram";
import { isApiError } from "@/services/ApiError";
import { AppLoader } from "@/components/AppLoader";
import { appContentWidthClass } from "@/ui/app-styles";

interface GameProps {
  id: number;
}

type HapticEventType = 'impactOccurred' | 'notificationOccurred';
type PlatformEventType = HapticEventType | 'openDeposit';
type HapticEventData = {
  type?: PlatformEventType;
  value?: string;
};
type ImpactValue = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';
type NotificationValue = 'error' | 'success' | 'warning';

const DepositForm = lazy(() =>
  import("@/components/Wallet/DepositForm/").then((module) => ({ default: module.DepositForm }))
);

const Game: FC<GameProps> = ({ id }) => {
  const [link, setLink] = useState<string>("");
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const ref = useRef<HTMLIFrameElement | null>(null);
  const refreshBalanceRef = useRef<(() => Promise<void>) | null>(null);
  const authStatusRef = useRef<'checking' | 'authenticated' | 'guest'>('checking');
  const userIdRef = useRef<number | null>(null);
  const { user, authStatus, refreshBalance } = useAuth();
  const telegramWebApp = getTelegramWebApp();

  refreshBalanceRef.current = refreshBalance;
  authStatusRef.current = authStatus;
  userIdRef.current = user?.id ?? null;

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
    return () => {
      if (authStatusRef.current !== 'authenticated' || !userIdRef.current) {
        return;
      }

      void refreshBalanceRef.current?.();
    };
  }, []);

  useEffect(() => {
    const handler = function (event: MessageEvent) {
      if (event.type !== 'message' || event.source !== ref.current?.contentWindow) {
        return;
      }

      const data = event.data as HapticEventData;
      if (data.type === 'openDeposit') {
        setIsDepositOpen(true);
        return;
      }

      if (data.type === 'impactOccurred' && data.value) {
        telegramWebApp?.HapticFeedback?.impactOccurred(data.value as ImpactValue);
      } else if (data.type === 'notificationOccurred' && data.value) {
        telegramWebApp?.HapticFeedback?.notificationOccurred(data.value as NotificationValue);
      }
    }

    window.addEventListener("message", handler, false)

    return () => window.removeEventListener("message", handler)
  }, [telegramWebApp])

  useEffect(() => {
    if (!isDepositOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDepositOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDepositOpen]);

  return (
    <div className="relative h-full min-h-[calc(100vh-180px)] w-full">
      <iframe className="h-full min-h-[calc(100vh-180px)] w-full border-0" id="game" src={link} ref={ref}></iframe>
      {isDepositOpen ? (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-[rgba(7,9,12,0.82)] p-4 backdrop-blur-sm"
          onClick={() => setIsDepositOpen(false)}
        >
          <div className={`relative ${appContentWidthClass}`} onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="absolute right-4 top-11 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[8px] border border-[rgba(0,0,0,0.85)] bg-[rgba(29,32,36,0.96)] text-[var(--color-text)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              onClick={() => setIsDepositOpen(false)}
              aria-label="Close deposit window"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="min-h-0 overflow-auto py-3">
              <Suspense fallback={<AppLoader />}>
                <DepositForm />
              </Suspense>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default Game;
