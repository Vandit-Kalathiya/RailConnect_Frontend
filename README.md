# RailConnect frontend

React and Vite application for passenger journeys and authorized railway operations.

## Development

```sh
npm install
npm run dev
npm run build
npm test
npm run lint
```

Configure the API gateway and WebSocket endpoints using `.env.example`. Authenticated workflows require the corresponding backend services. Never commit real credentials or substitute fake payment success for unavailable services.

## Code organization

Pages and domain components live in `src/features`. Shared controls live in `src/components/ui`; passenger and operations shells have separate navigation. Routes load pages on demand. API adapters and shared state remain in `src/services` and `src/context`.

Read [UI conventions](docs/UI_GUIDE.md) before adding interface components. See [verification and release notes](docs/UI_REFACTOR_REVIEW.md) for the redesign scope, checks and remaining production work.
