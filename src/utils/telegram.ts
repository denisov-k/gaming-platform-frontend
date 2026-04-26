export interface TelegramWebApp {
  initData?: string;
  openTelegramLink: (url: string) => void;
  openLink: (url: string) => void;
  openInvoice?: (url: string, callback?: (status: 'paid' | 'cancelled' | 'failed' | 'pending' | string) => void) => void;
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
  };
}

export function getTelegramWebApp(): TelegramWebApp | null {
  if (typeof Telegram === 'undefined' || !Telegram.WebApp) {
    return null;
  }

  return Telegram.WebApp as TelegramWebApp;
}
