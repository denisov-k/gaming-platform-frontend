import ServiceTransport from '@/services/Transport';
import Config from '@/services/Config';

// Product events (backend services/Analytics keeps the list of names it
// accepts). Kept in a queue and sent in batches once the player is signed in;
// nothing leaves for outside services.
type EventProps = Record<string, string | number | boolean | null | undefined>;
type QueuedEvent = { name: string; source: 'platform' | 'crash'; props: EventProps };

const transport = new ServiceTransport();
const BATCH = 20;
// Short: a player who leaves within seconds is exactly the one to see.
const FLUSH_DELAY_MS = 1000;
// Before sign-in the queue is kept, within reason.
const MAX_QUEUE = 100;

let queue: QueuedEvent[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
let ready = false;

function schedule() {
  if (timer || !ready) return;
  timer = setTimeout(() => {
    timer = null;
    flush();
  }, FLUSH_DELAY_MS);
}

export function track(name: string, props: EventProps = {}, source: 'platform' | 'crash' = 'platform') {
  const clean: EventProps = {};
  Object.entries(props).forEach(([key, value]) => {
    if (value !== undefined && value !== null) clean[key] = value;
  });
  queue.push({ name, source, props: clean });
  if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE);
  if (ready && queue.length >= BATCH) flush();
  else schedule();
}

export function flush() {
  if (!ready || !queue.length) return;
  const events = queue.splice(0, BATCH);
  transport.request('/analytics/events', { events }, 'post').catch(() => {
    // Lost: analytics is never worth an error for the player.
  });
  if (queue.length) schedule();
}

// Signed in: events can go (the server needs the session). Signed out: they
// wait in the queue.
export function setAnalyticsReady(value: boolean) {
  ready = value;
  if (ready) flush();
}

// What is left when the app is hidden or closed. An ordinary request is
// dropped with the page; a keepalive one is finished by the browser.
function flushOnLeave() {
  if (!ready || !queue.length) return;
  const events = queue.splice(0, BATCH);
  try {
    const base = String(Config.data?.api.http.baseURL || '/').replace(/\/+$/, '');
    void fetch(`${base}/analytics/events`, {
      method: 'POST',
      keepalive: true,
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ events }),
    }).catch(() => undefined);
  } catch {
    // Lost: analytics is never worth an error for the player.
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushOnLeave();
  });
  window.addEventListener('pagehide', flushOnLeave);
}
