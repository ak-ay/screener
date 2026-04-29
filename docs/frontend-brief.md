# Frontend Brief

## Product Goal

Build a stock screener website where users can discover predefined investing/trading strategies, inspect strategy results, filter by criteria, and open details for a strategy before taking action.

This is not an algo-deployment product in the initial scope. The frontend should communicate strategy discovery, screening logic, performance context, and stock results clearly.

## Design Direction

The current UI is styled after the premium Maxdor Capital reference:

- White and soft surface backgrounds
- Green primary accent with muted blue and gold secondary accents
- Large `Outfit` display typography and `Plus Jakarta Sans` body text
- Glass-style sticky navigation
- Animated orbital hero visual
- Bento-style rounded strategy cards with soft shadows and hover lift
- Subtle grid background and low-contrast borders

## Reference Pattern

Stratzy Explore is a useful reference for:

- Strategy cards with concise metadata
- Filters by instrument, trading style, investment, and risk tolerance
- Featured and popular strategy sections
- Performance/backtest indicators
- Clear calls to action from listing to detail

For this project, adapt the pattern to stock-screening strategies instead of automated algo deployment.

## Target Users

- Retail investors exploring stock ideas
- Traders looking for predefined screeners
- Users who want strategy-led discovery without writing custom queries
- Internal analysts who may create and publish strategies later

## Core Pages

### Home / Explore

Primary strategy discovery page.

Required UI:

- Header with logo, navigation, search, and account/action area
- Hero/search area focused on finding strategies or stocks
- Filter panel for strategy category, risk, timeframe, market cap, sector, and return profile
- Strategy card grid
- Featured strategies section
- Popular strategies section
- Empty, loading, and error states

### Strategy Detail

Detailed view for one strategy.

Required UI:

- Strategy title, category, risk level, timeframe, and short description
- Strategy logic summary
- Backtest/performance summary
- Chart area for returns or equity curve
- Current matching stocks table
- Key metrics such as CAGR, drawdown, win rate, volatility, and number of stocks matched
- Disclaimer block for market risk and non-advisory positioning

### Screener Results

Table-first stock result view.

Required UI:

- Sortable stock table
- Column controls
- Filters applied summary
- Export button placeholder if backend supports it later
- Pagination or infinite loading
- Stock detail quick view or link

### Compare Strategies

Optional but valuable second phase.

Required UI:

- Select two to four strategies
- Compare risk, return, drawdown, stock count, and historical consistency
- Compact chart comparison

## Strategy Card Content

Each card should show:

- Strategy name
- Strategy category
- Short description
- Risk level
- Timeframe
- Minimum capital, if applicable
- Number of matching stocks
- Primary performance metric
- Last updated timestamp
- CTA: View details

## Available Strategies

The current frontend uses the strategy list supplied from the handwritten product note.

### Intraday / Market Session

- `15-min-orb`: 15 Min ORB
- `pdh`: PDH
- `pdl`: PDL
- `open-high`: O = H
- `open-low`: O = L
- `top-gainer`: Top Gainer
- `top-loser`: Top Loser
- `nr7-breakout`: NR7 Breakout
- `5-min-momentum-spike`: 5 Min Momentum Spike
- `10-min-momentum-spike`: 10 Min Momentum Spike
- `2d-hl-breakout`: 2D H/L Breakout

### Swing / Weekly

- `52-week-high`: 52 Week High
- `52-week-low`: 52 Week Low
- `10d-bo`: 10D B.O
- `50d-bo`: 50D B.O
- `volume-break`: Volume Break
- `seasonality`: Seasonality

Backend should use these IDs or provide a stable mapping table before integration starts.

## Suggested Filter Groups

- Strategy type: Intraday, Swing, Breakout, Momentum, Market Breadth
- Risk: Low, Medium, High
- Time horizon: Intraday, Short term, Positional, Long term
- Market cap: Large cap, Mid cap, Small cap, Micro cap
- Sector
- Exchange: NSE, BSE, US, or other supported market
- Performance: CAGR, 1Y return, drawdown, consistency
- Valuation: P/E, P/B, EV/EBITDA, dividend yield
- Financial quality: ROE, ROCE, debt/equity, sales growth, profit growth

## Frontend Architecture

Implemented structure:

```text
src/
  App.tsx
  formatters.ts
  main.tsx
  mock-data.ts
  styles.css
  types.ts
```

The current implementation keeps components in `App.tsx` because this is still a compact prototype. When the app grows, split these into:

- `components/filters`
- `components/strategy`
- `components/results`
- `components/charts`
- `components/layout`

## State Handling

The frontend should explicitly handle:

- Loading strategy list
- Loading strategy details
- Empty strategy results
- No stocks matching selected filters
- API unavailable
- Stale data or last updated status
- Backend validation errors for unsupported filter combinations

## Documentation During Development

Every frontend feature should document:

- Page or component name
- Purpose
- Props or data requirements
- Backend dependency
- Mock data used
- Known limitations
- Integration notes for backend developer

## Delivery Phases

### Phase 1: UX and Static Frontend

- Status: done
- Layout, visual system, strategy cards, filters, featured strategies, and responsive behavior are implemented.

### Phase 2: Strategy Detail and Results

- Status: mostly done
- Strategy details, stock result table, and mock performance chart are implemented.
- Loading and API error states should be added when the real API layer is introduced.

### Phase 3: Backend Integration

- Status: pending backend
- Replace mocks with API client calls
- Validate response contracts
- Add API error handling
- Confirm pagination, sorting, and filtering behavior

### Phase 4: Polish and Delivery

- Status: pending final content/API
- Accessibility pass
- Mobile QA
- Browser QA
- Final documentation
- Handoff notes for backend and deployment

## Implemented Frontend Files

- `src/App.tsx`: main screen, filters, strategy cards, selected strategy detail, chart, and stock table
- `src/mock-data.ts`: mock strategy and stock data matching the backend contract
- `src/types.ts`: shared frontend/backend data model types
- `src/formatters.ts`: currency, percentage, date, risk, and horizon labels
- `src/styles.css`: responsive product UI styling
