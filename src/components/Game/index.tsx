import { FC, lazy, Suspense, useCallback } from "react";
import { useEffect, useState, useRef } from "react";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { track } from "@/utils/analytics";

import { useAuth } from "@/hooks/use-auth";

import Service from '@/services/Games.ts';
import { getTelegramWebApp, requestWriteAccess, takeWriteAccessOffer } from "@/utils/telegram";
import TasksService from "@/services/Tasks";
import { refreshDepositBonus, useDepositBonus } from "@/hooks/use-deposit-bonus";
import { useDailyBox } from "@/hooks/use-daily-box";
import type { TaskDto } from "@/services/Tasks";

// Pause between the end of the first demo round and the offer to let the
// bot write.
const WRITE_ACCESS_DELAY_MS = 1500;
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
type PlatformEventType = HapticEventType | 'openDeposit' | 'requestInsets' | 'keyboardVisibility' | 'track' | 'demoRoundFinished' | 'requestWriteAccess' | 'openPromo';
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
  const [suggestedDeposit, setSuggestedDeposit] = useState<number | null>(null);
  const [depositEntry, setDepositEntry] = useState('game_other');
  const ref = useRef<HTMLIFrameElement | null>(null);
  const refreshBalanceRef = useRef<(() => Promise<void>) | null>(null);
  // The promo task paid for letting the bot write, while its offer is up.
  const writeAccessTaskRef = useRef<TaskDto | null>(null);
  const authStatusRef = useRef<'checking' | 'authenticated' | 'guest'>('checking');
  const userIdRef = useRef<number | null>(null);
  const { user, authStatus, refreshBalance } = useAuth();
  // The first deposit bonus, for the game's offer (its line above the bet
  // fields and the card after a demo win).
  const depositBonus = useDepositBonus(user?.id);
  const depositBonusRef = useRef(depositBonus);
  depositBonusRef.current = depositBonus;
  // The box of the day (the promo section): while today's is closed the game
  // says so after a demo round, once a visit.
  const navigate = useNavigate();
  const dailyBox = useDailyBox(user?.id);
  const dailyBoxRef = useRef(dailyBox);
  dailyBoxRef.current = dailyBox;
  const boxHintShownRef = useRef(false);
  const sendDepositBonus = useCallback(() => {
    const bonus = depositBonusRef.current;
    ref.current?.contentWindow?.postMessage(
      { type: 'depositBonus', available: Boolean(bonus), percent: bonus?.percent ?? 0, max: bonus?.max ?? 0 },
      '*'
    );
  }, []);

  useEffect(() => {
    sendDepositBonus();
  }, [depositBonus, sendDepositBonus]);

  // The deposit window closed: a deposit may have come in, and with it the
  // bonus is gone.
  const wasDepositOpen = useRef(false);
  useEffect(() => {
    if (wasDepositOpen.current && !isDepositOpen) void refreshDepositBonus();
    wasDepositOpen.current = isDepositOpen;
  }, [isDepositOpen]);
  const { i18n } = useTranslation();
  const language = i18n.language;
  // Read when the link is made; a later change is sent instead of reloading
  // the game (see sendLanguage).
  const languageRef = useRef(language);
  languageRef.current = language;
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
        // and the interface language (changes are sent, see sendLanguage).
        setLink(response.link + '?token=' + response.token + '&lang=' + encodeURIComponent(languageRef.current));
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

  // The language chosen in the profile, so the game speaks it too.
  const sendLanguage = useCallback(() => {
    const frame = ref.current;

    if (!frame?.contentWindow || !link) {
      return;
    }

    frame.contentWindow.postMessage(
      { type: 'platformLanguage', language: language },
      new URL(link, window.location.href).origin
    );
  }, [language, link]);

  useEffect(() => {
    sendLanguage();
  }, [sendLanguage]);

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
        // The game has started (or started again): it is told about the
        // first deposit bonus as it stands now.
        sendDepositBonus();
        return;
      }

      if (data.type === 'openDeposit') {
        const request = event.data as { amount?: unknown; from?: unknown };
        // What the bet lacks (dollars, to the cent), when the game sends it.
        const amount = Number(request.amount);
        setSuggestedDeposit(Number.isFinite(amount) && amount > 0 ? Math.max(1, Math.ceil(amount * 100) / 100) : null);
        // Where in the game (the bet button, the demo hint, the top bar).
        setDepositEntry(`game_${typeof request.from === 'string' ? request.from.slice(0, 24) : 'other'}`);
        setIsDepositOpen(true);
        return;
      }

      // A demo round is over: the game may offer to let the bot write (a
      // moment later, so the result is seen first). The game shows the
      // offer; Telegram's question opens when the player accepts it.
      if (data.type === 'demoRoundFinished') {
        window.setTimeout(() => {
          if (!activeRef.current) return;
          // Nothing to ask about the bot (it may write already, or was
          // asked): the box of the day instead, if it is still closed.
          if (!takeWriteAccessOffer()) {
            if (dailyBoxRef.current?.available && !boxHintShownRef.current) {
              boxHintShownRef.current = true;
              ref.current?.contentWindow?.postMessage({ type: 'offerDailyBox' }, '*');
            }
            return;
          }
          // With the reward of the promo task for it, while that task is open.
          // A player who has done the task already let the bot write (in
          // this visit: Telegram's data here is from the app's start and
          // still says otherwise), so there is nothing to offer.
          TasksService.getList()
            .then((tasks) => tasks.find((task) => task.type === 'bot_messages') ?? null)
            .catch(() => null)
            .then((task) => {
              if (task?.completed) return;
              writeAccessTaskRef.current = task;
              ref.current?.contentWindow?.postMessage(
                { type: 'offerWriteAccess', ...(task ? { reward: Number(task.reward) } : {}) },
                '*'
              );
            });
        }, WRITE_ACCESS_DELAY_MS);
        return;
      }

      if (data.type === 'openPromo') {
        navigate('/promo');
        return;
      }

      if (data.type === 'requestWriteAccess') {
        requestWriteAccess((allowed) => {
          track('write_access', { allowed });
          const task = writeAccessTaskRef.current;
          if (!allowed || !task) return;
          // The server asks Telegram itself before it pays. If it does not
          // pay, the task stays open in the promo section.
          TasksService.complete(task.id)
            .then(() => {
              writeAccessTaskRef.current = null;
              ref.current?.contentWindow?.postMessage({ type: 'writeAccessRewarded', reward: Number(task.reward) }, '*');
              getTelegramWebApp()?.HapticFeedback?.notificationOccurred('success');
              void refreshBalanceRef.current?.();
            })
            .catch(() => undefined);
        });
        return;
      }

      // The game's own product events, stored with the platform's.
      if (data.type === 'track') {
        const message = event.data as { name?: unknown; props?: unknown };
        if (typeof message.name === 'string') {
          track(message.name, (message.props && typeof message.props === 'object' ? message.props : {}) as Record<string, string | number | boolean>, 'crash');
        }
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
      <iframe className="min-h-0 w-full flex-1 border-0" id="game" src={link} ref={ref} onLoad={() => { sendInsets(); sendVisibility(); sendLanguage(); }}></iframe>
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
                <DepositForm suggestedAmount={suggestedDeposit} entry={depositEntry} />
              </Suspense>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default Game;
