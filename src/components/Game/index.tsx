import { FC, lazy, Suspense, useCallback } from "react";
import { useEffect, useState, useRef } from "react";
import { X } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";

import Service from '@/services/Games.ts';
import { getTelegramWebApp } from "@/utils/telegram";
import { SAFE_AREA_CHANGED_EVENT } from "@/utils/safeArea";
import { setFrameKeyboardOpen } from "@/utils/keyboard";
import { isApiError } from "@/services/ApiError";
import { AppLoader } from "@/components/AppLoader";
import { appActionIconButtonClass, appContentWidthClass } from "@/ui/app-styles";

interface GameProps {
  id: number;
  // False while the game is kept mounted but hidden (another section is open).
  active?: boolean;
}

type HapticEventType = 'impactOccurred' | 'notificationOccurred';
type PlatformEventType = HapticEventType | 'openDeposit' | 'requestInsets' | 'keyboardVisibility';
type HapticEventData = {
  type?: PlatformEventType;
  value?: string;
  // keyboardVisibility: whether a field in the game has the keyboard.
  open?: boolean;
};
type ImpactValue = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';
type NotificationValue = 'error' | 'success' | 'warning';

const DepositForm = lazy(() =>
  import("@/components/Wallet/DepositForm/").then((module) => ({ default: module.DepositForm }))
);

function readCssPx(name: string) {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

const Game: FC<GameProps> = ({ id, active = true }) => {
  const [link, setLink] = useState<string>("");
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const ref = useRef<HTMLIFrameElement | null>(null);
  const refreshBalanceRef = useRef<(() => Promise<void>) | null>(null);
  const authStatusRef = useRef<'checking' | 'authenticated' | 'guest'>('checking');
  const userIdRef = useRef<number | null>(null);
  const { user, authStatus, refreshBalance } = useAuth();
  const telegramWebApp = getTelegramWebApp();

  refreshBalanceRef.current = refreshBalance;
  const activeRef = useRef(active);
  activeRef.current = active;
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

        // The game fills the screen; how much of it is covered is sent
        // separately (see sendInsets).
        setLink(response.link + '?token=' + response.token);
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
  }, [id, user?.id]);

  useEffect(() => {
    return () => {
      if (authStatusRef.current !== 'authenticated' || !userIdRef.current) {
        return;
      }

      void refreshBalanceRef.current?.();
    };
  }, []);

  // The game runs under Telegram's buttons and under the menu so its scene
  // fills the screen. It is told how much is covered at the top and bottom
  // and moves only its own panels and controls out of the way.
  const sendInsets = useCallback(() => {
    const frame = ref.current;

    if (!frame?.contentWindow || !link) {
      return;
    }

    const frameRect = frame.getBoundingClientRect();

    // Hidden (another section is open): nothing to measure; sent on return.
    if (frameRect.height === 0) {
      return;
    }

    // This page's own menu: a hidden page keeps its menu in the document too.
    const footer = frame.closest('[data-layout]')?.querySelector<HTMLElement>('#footer') ?? null;
    const top = Math.max(0, readCssPx('--app-safe-top') - frameRect.top);
    // A hidden menu (keyboard open) covers nothing.
    const footerRect = footer?.getBoundingClientRect();
    const bottom = footerRect && footerRect.height > 0 ? Math.max(0, frameRect.bottom - footerRect.top) : 0;

    frame.contentWindow.postMessage(
      { type: 'platformInsets', top: Math.round(top), bottom: Math.round(bottom) },
      new URL(link, window.location.href).origin
    );
  }, [link]);

  // Pause the game's 3D scene while it is hidden (it keeps its connection and
  // state), resume and re-measure when its section is opened again.
  const sendVisibility = useCallback(() => {
    const frame = ref.current;

    if (!frame?.contentWindow || !link) {
      return;
    }

    frame.contentWindow.postMessage(
      { type: 'platformVisibility', visible: active },
      new URL(link, window.location.href).origin
    );
  }, [active, link]);

  const wasActiveRef = useRef(active);

  useEffect(() => {
    sendVisibility();

    if (active) {
      sendInsets();
    } else {
      // Another section: the game's keyboard is gone with it.
      setFrameKeyboardOpen(false);
    }

    if (!active && wasActiveRef.current && authStatusRef.current === 'authenticated' && userIdRef.current) {
      // Leaving the game: bets and wins changed the balance shown elsewhere.
      void refreshBalanceRef.current?.();
    }

    wasActiveRef.current = active;
  }, [active, sendInsets, sendVisibility]);

  useEffect(() => {
    const footer = ref.current?.closest('[data-layout]')?.querySelector<HTMLElement>('#footer') ?? null;
    const observer = typeof ResizeObserver !== 'undefined' && footer ? new ResizeObserver(() => sendInsets()) : null;

    if (observer && footer) {
      observer.observe(footer);
    }

    window.addEventListener('resize', sendInsets);
    window.addEventListener(SAFE_AREA_CHANGED_EVENT, sendInsets);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', sendInsets);
      window.removeEventListener(SAFE_AREA_CHANGED_EVENT, sendInsets);
    };
  }, [sendInsets]);

  useEffect(() => {
    const handler = function (event: MessageEvent) {
      if (event.type !== 'message' || event.source !== ref.current?.contentWindow) {
        return;
      }

      const data = event.data as HapticEventData;
      if (data.type === 'requestInsets') {
        sendInsets();
        return;
      }

      if (data.type === 'openDeposit') {
        setIsDepositOpen(true);
        return;
      }

      // A field in the game has the keyboard: hide the menu, as for fields
      // of the platform's own pages.
      if (data.type === 'keyboardVisibility') {
        setFrameKeyboardOpen(Boolean(data.open) && activeRef.current);
        return;
      }

      // The game keeps running while hidden behind another section; its
      // vibrations would then come out of nowhere.
      if (!activeRef.current) {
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
  }, [sendInsets, telegramWebApp])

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
    // Fills the whole screen; the menu floats over the bottom of it.
    <div className="relative flex min-h-0 w-full flex-1 flex-col">
      <iframe className="min-h-0 w-full flex-1 border-0" id="game" src={link} ref={ref} onLoad={() => { sendInsets(); sendVisibility(); }}></iframe>
      {isDepositOpen ? (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-[rgba(7,9,12,0.82)] p-4 backdrop-blur-sm"
          onClick={() => setIsDepositOpen(false)}
        >
          <div className={`relative ${appContentWidthClass}`} onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className={`absolute right-4 top-11 z-10 -translate-y-1/2 ${appActionIconButtonClass}`}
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
