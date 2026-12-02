export interface TelegramWebApp {
  initData?: string;
  initDataUnsafe?: {
    start_param?: string;
    user?: { language_code?: string; allows_write_to_pm?: boolean };
  };
  isFullscreen?: boolean;
  onEvent?: (eventType: string, callback: () => void) => void;
  offEvent?: (eventType: string, callback: () => void) => void;
  openTelegramLink: (url: string) => void;
  openLink: (url: string) => void;
  // Telegram's own question "let the bot write to you?" (Bot API 6.9).
  requestWriteAccess?: (callback?: (allowed: boolean) => void) => void;
  openInvoice?: (url: string, callback?: (status: 'paid' | 'cancelled' | 'failed' | 'pending' | string) => void) => void;
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
  };
  // The back arrow in Telegram's header (used to close sheets).
  BackButton?: {
    show?: () => void;
    hide?: () => void;
    onClick?: (callback: () => void) => void;
    offClick?: (callback: () => void) => void;
  };
}

export function getTelegramWebApp(): TelegramWebApp | null {
  if (typeof Telegram === 'undefined' || !Telegram.WebApp) {
    return null;
  }

  return Telegram.WebApp as TelegramWebApp;
}

const WRITE_ACCESS_ASKED_KEY = 'writeAccessAsked';

// Whether to offer, now, to let the bot write to the player: once per
// device, and not when Telegram says the bot may already write. A player
// who opened the app from a link never started the bot, so it cannot send
// them anything (reminders, the prize draw) until they allow it.
export function takeWriteAccessOffer(): boolean {
  const app = getTelegramWebApp();
  if (!app?.initData || typeof app.requestWriteAccess !== 'function') return false;
  if (app.initDataUnsafe?.user?.allows_write_to_pm) return false;
  try {
    if (window.localStorage.getItem(WRITE_ACCESS_ASKED_KEY) === '1') return false;
    window.localStorage.setItem(WRITE_ACCESS_ASKED_KEY, '1');
  } catch {
    // Without storage it would offer on every visit.
    return false;
  }
  return true;
}

// Telegram's own question, after the player accepted the offer.
export function requestWriteAccess(onAnswer: (allowed: boolean) => void) {
  const app = getTelegramWebApp();
  if (!app?.initData || typeof app.requestWriteAccess !== 'function') return;
  try {
    app.requestWriteAccess((allowed) => onAnswer(Boolean(allowed)));
  } catch {
    // An old Telegram without the method.
  }
}

export function isTelegramFullscreen() {
  return Boolean(getTelegramWebApp()?.isFullscreen);
}

export function triggerTelegramImpact(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'medium') {
  getTelegramWebApp()?.HapticFeedback?.impactOccurred(style);
}

export function triggerTelegramNotification(type: 'error' | 'success' | 'warning') {
  getTelegramWebApp()?.HapticFeedback?.notificationOccurred(type);
}
