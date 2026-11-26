import path from "path"
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import mkcert from 'vite-plugin-mkcert'
import type { Plugin } from 'vite'

// Dev only: serves the TonConnect manifest for whatever address the app was
// opened at (localhost, or a tunnel such as ngrok for the Telegram mini app).
// The wallet downloads the manifest from that address, so a fixed localhost
// URL fails with "manifest error" as soon as the app is opened from outside.
function tonConnectDevManifest(): Plugin {
  return {
    name: 'tonconnect-dev-manifest',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/tonconnect-manifest.dev.json', (req, res) => {
        const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
        const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost:8080').split(',')[0].trim();
        const protocol = forwardedProto || (server.config.server.https ? 'https' : 'http');
        const origin = `${protocol}://${host}`;
        // When the manifest is served from a different host than the app
        // (a separate tunnel), ?app= carries the app's own address.
        const requestedApp = new URL(req.originalUrl || req.url || '/', origin).searchParams.get('app');
        const appOrigin = requestedApp && /^https?:\/\/[^/\s]+$/.test(requestedApp) ? requestedApp : origin;

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Cache-Control', 'no-store');
        res.end(JSON.stringify({
          url: `${appOrigin}/`,
          name: 'Gaming Platform Dev',
          // Wallets expect a PNG icon; SVG is not supported.
          iconUrl: `${origin}/cap.png`,
        }));
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: true,
    port: 8080,
    strictPort: true,
    cors: true,
    // One address for everything, as in production behind a reverse proxy:
    // the platform API under /api/, each game under /games/<name>/. Works the
    // same through a tunnel (Telegram, phones), with no CORS and first-party
    // cookies for the games' iframes. Order matters: first match wins.
    proxy: {
      '/api/': {
        target: process.env.PLATFORM_API_URL || 'http://localhost:3000',
        rewrite: (url) => url.replace(/^\/api/, ''),
      },
      // Crash game server: Socket.IO and the one-time-token endpoint.
      '/games/crash/socket.io': {
        target: process.env.CRASH_SERVER_URL || 'http://localhost:3003',
        ws: true,
        rewrite: (url) => url.replace(/^\/games\/crash/, ''),
      },
      '/games/crash/ott': {
        target: process.env.CRASH_SERVER_URL || 'http://localhost:3003',
        rewrite: (url) => url.replace(/^\/games\/crash/, ''),
      },
      // Crash game client, a Vite dev server started with base /games/crash/.
      '/games/crash': {
        target: process.env.CRASH_CLIENT_URL || 'http://localhost:8084',
        ws: true,
      },
    },
  },
  preview: {
    port: 8080,
    strictPort: true,
  },
  plugins: [react(), mkcert(), tonConnectDevManifest()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      buffer: 'buffer',
    },
  },
  optimizeDeps: {
    include: ['buffer'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return;
          }

          if (id.includes('react') || id.includes('scheduler')) {
            return 'vendor-react';
          }

          if (id.includes('@twa-dev') || id.includes('telegram-webapps')) {
            return 'vendor-telegram';
          }

          if (id.includes('@tonconnect') || id.includes('@ton/') || id.includes('@ledgerhq')) {
            return 'vendor-ton';
          }

          if (id.includes('i18next') || id.includes('react-i18next')) {
            return 'vendor-i18n';
          }

          return 'vendor';
        },
      },
    },
  },

})
