export interface TelegramWebApp {
  initData?: string;
  initDataUnsafe?: {
    start_param?: string;
    user?: { language_code?: string };
  };
  isFullscreen?: boolean;
  onEvent?: (eventType: string, callback: () => void) => void;
  offEvent?: (eventType: string, callback: () => void) => void;
  openTelegramLink: (url: string) => void;
  openLink: (url: string) => void;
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

export function isTelegramFullscreen() {
  return Boolean(getTelegramWebApp()?.isFullscreen);
}

export function triggerTelegramImpact(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'medium') {
  getTelegramWebApp()?.HapticFeedback?.impactOccurred(style);
}

export function triggerTelegramNotification(type: 'error' | 'success' | 'warning') {
  getTelegramWebApp()?.HapticFeedback?.notificationOccurred(type);
}
