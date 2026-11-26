import { getTelegramWebApp } from '@/utils/telegram';

// Width of the corner Telegram keeps for its own buttons (menu, close) in
// fullscreen mode, measured from the right edge of the window.
const TELEGRAM_BUTTONS_WIDTH = 150;

const TELEGRAM_EVENTS = ['viewportChanged', 'safeAreaChanged', 'contentSafeAreaChanged', 'fullscreenChanged'];

export const SAFE_AREA_CHANGED_EVENT = 'app-safe-area-changed';

function readCssPx(name: string) {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

// Publishes --app-safe-top and --app-safe-bottom: the space the app must keep
// free at the top and bottom of its column.
//
// Telegram reports two kinds of insets as CSS variables: the device's (status
// bar, notch, home indicator) and its own buttons' (fullscreen mode). The
// buttons sit in the top-right corner of the window. On a phone the app's
// column spans the whole width and runs under them; on a desktop the column
// is narrow and centred, so they cover nothing and their inset is ignored.
function update() {
  const root = document.getElementById('root');
  const rootRect = root?.getBoundingClientRect();
  const reachesButtons = !rootRect || (window.innerWidth - rootRect.right) < TELEGRAM_BUTTONS_WIDTH;

  const top = readCssPx('--tg-safe-area-inset-top') + (reachesButtons ? readCssPx('--tg-content-safe-area-inset-top') : 0);
  const bottom = readCssPx('--tg-safe-area-inset-bottom') + readCssPx('--tg-content-safe-area-inset-bottom');

  const style = document.documentElement.style;
  const nextTop = `${Math.round(top)}px`;
  const nextBottom = `${Math.round(bottom)}px`;

  // Only write on change: the style attribute is observed below, so writing
  // the same values again would loop.
  if (style.getPropertyValue('--app-safe-top') === nextTop && style.getPropertyValue('--app-safe-bottom') === nextBottom) {
    return;
  }

  style.setProperty('--app-safe-top', nextTop);
  style.setProperty('--app-safe-bottom', nextBottom);
  window.dispatchEvent(new Event(SAFE_AREA_CHANGED_EVENT));
}

export function installSafeArea() {
  update();

  // Telegram updates its variables right after these events; read just after.
  const scheduleUpdate = () => window.setTimeout(update, 0);

  window.addEventListener('resize', scheduleUpdate);
  TELEGRAM_EVENTS.forEach((name) => getTelegramWebApp()?.onEvent?.(name, scheduleUpdate));

  // Telegram may set its variables before or after the app starts.
  new MutationObserver(scheduleUpdate).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['style'],
  });
}
