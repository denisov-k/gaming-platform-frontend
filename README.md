# Gaming Platform Frontend

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Make sure the backend is available. The default local frontend config expects the API at `http://localhost:3000/`.

3. Start the dev server:

```bash
npm run dev
```

The app is served by Vite. For local Telegram WebApp testing, the repository currently expects the frontend on `https://localhost:8080`.

## Runtime config

The frontend reads runtime config from `public/config/{env}.json` based on the active Vite mode (`import.meta.env.MODE`).

- `public/config/development.json` is used in local development.
- `public/config/production.json` is used for production builds and preview.

Current config keys:

- `api.http.baseURL`
- `api.ton.manifestURL`
- `api.telegram.twaURL`

If backend or Telegram endpoints change, update the matching config file before building or deploying.

## Scripts

- `npm run dev` starts the local Vite development server.
- `npm run build` creates a production build in `dist/`.
- `npm run lint` runs ESLint.
- `npm run preview` serves the built bundle locally with Vite preview.
- `npm run start` serves the built bundle on `0.0.0.0:3000`.

Typical local verification flow:

```bash
npm run lint
npm run build
npm run preview
```

## Deployment notes

Suggested release flow:

1. Verify the correct `public/config/production.json`.
2. Run `npm ci`.
3. Run `npm run lint`.
4. Run `npm run build`.
5. Start the built app with `npm run start` or the Docker image.

Current known environments:

- `dev`: `https://poker.frontend-platform.dev.cookies.games`
- `stage`: `https://poker.frontend-platform.stage.cookies.games`
