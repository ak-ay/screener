# TMA Stock Screener Frontend

Frontend workspace for a strategy-based stock screener website.

The product direction is inspired by strategy marketplace/screener experiences such as Stratzy Explore, but this project is focused on stock screening strategies rather than algo deployment.

## Frontend Role

The frontend scope is to design, develop, document, and deliver the user-facing web application. Backend APIs, database design, screening calculations, authentication, and market-data pipelines are expected to be owned by the backend team.

## Documentation

- [Frontend Brief](./docs/frontend-brief.md): product scope, pages, UX, components, and delivery phases.
- [API Handoff Contract](./docs/api-contract.md): expected backend endpoints, data models, loading states, and integration assumptions.

## Implemented Stack

- Vite React
- TypeScript
- CSS modules via `src/styles.css`
- Recharts for performance visuals
- Lucide React for interface icons

## Run Locally

```bash
npm install
npm run dev
```

Backend API URL, when available:

```bash
cp .env.example .env
```

Then set:

```env
VITE_API_BASE_URL=https://your-backend-domain.com
```

When `VITE_API_BASE_URL` is empty, the frontend uses mock data.

Production check:

```bash
npm run build
npm run lint
```

## Current Frontend

The app is currently a backend-independent prototype using typed mock data:

- Explore page with search, filters, strategy cards, featured strategies, and selected detail panel
- Strategy detail panel with rules, metrics, backtest chart, and disclaimer
- Current stock matches table with sorting and export placeholder
- Responsive layouts for desktop, tablet, and mobile

## Backend Integration Approach

1. Keep the UI components unchanged where possible.
2. Set `VITE_API_BASE_URL` so `src/api-client.ts` calls the backend instead of mock data.
3. Add loading, empty, and error states around the API calls.
4. Confirm final legal/compliance disclaimer text with the business/backend owner.
