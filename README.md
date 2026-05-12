# PulseOps | Real-Time DevOps Monitoring Platform

High-performance real-time analytics dashboard built with Vue 3, TypeScript, and ECharts. Streams live infrastructure metrics with sub-second updates, interactive charts, and production-grade resilience patterns.

## Quick Start

```bash
npm install
npm run dev          # → http://localhost:5173
npm test             # 70 unit tests
npm run test:coverage # with coverage report
npm run test:e2e     # 10 Playwright E2E tests
npm run build        # production build + PWA
npm run analyze      # build + bundle visualization → dist/stats.html
```

### Environment Variables

Copy `.env.example` → `.env` and configure:

```env
VITE_WS_URL=                         # WebSocket endpoint (empty = mock mode)
VITE_SENTRY_DSN=                     # Sentry DSN (empty = no error tracking)
VITE_STREAM_INTERVAL_MS=1000         # Mock data interval
VITE_SIMULATE_ERRORS=true            # Random malformed payloads + disconnects
VITE_LOG_LEVEL=info                  # debug | info | warn | error
VITE_APP_ENV=development             # production = enables Sentry
```

---

## Architecture

```
src/
├── config/env.ts          # Centralized env config (VITE_* → typed AppConfig)
├── types/metrics.ts       # Zod schemas → inferred TS types
├── services/
│   ├── types.ts           # RealtimeDataSource interface
│   ├── mockStream.ts      # Mock implementation (drift-based, spikes, disconnects)
│   ├── websocketStream.ts # WebSocket implementation (exponential backoff)
│   ├── dataSourceFactory.ts # Auto-selects mock vs WS via VITE_WS_URL
│   ├── validators.ts      # Zod safeParse for all 4 data types
│   └── errorReporting.ts  # Sentry with dynamic CDN loading
├── stores/
│   ├── metrics.store.ts   # MetricSnapshot[], ServerNode[], ServiceMetric[]
│   ├── activity.store.ts  # ActivityEvent[] with filtering
│   └── theme.store.ts     # Dark/light mode with localStorage persistence
├── composables/
│   ├── useRealtimeStream.ts   # Provide/inject singleton stream lifecycle
│   └── useChartData.ts        # Version-gated ECharts option builders
├── components/
│   ├── charts/BaseChart.vue   # Generic ECharts wrapper (resize, theme, version)
│   ├── dashboard/             # Header with controls, status indicator
│   ├── feed/ActivityFeed.vue  # Live log with search, filter, auto-scroll
│   ├── metrics/MetricCard.vue # Animated summary card
│   └── ui/                    # ErrorBoundary, CommandPalette, ThemeToggle, etc.
├── utils/
│   ├── logger.ts          # Structured logger with transport system
│   ├── formatters.ts      # Time, number, duration formatting
│   ├── constants.ts       # Colors, regions, service names
│   └── throttling.ts      # Throttle/debounce utilities
└── test/                  # 9 test files, 70 tests
```

### Data Flow

```
MockRealtimeService / WebSocketRealtimeService
  │
  │  onMetric / onActivity / onServerUpdate / onServiceMetrics
  ▼
dataSourceFactory.ts  ───  appConfig.stream.backendUrl
  │                         (empty → mock, set → WebSocket)
  ▼
useRealtimeStream (composable, singleton via provide/inject)
  │
  ├── validates via Zod (validators.ts)
  ├── commits to Pinia stores
  └── tracks connection status + error count
        │
        ▼
  metrics.store ─── filteredMetrics (time-range filtered)
  activity.store ── filteredEvents (severity + search filtered)
        │
        ▼
  useChartData (composable)
    │
    ├── chartVersion (auto-increments on each data update)
    ├── buildSystemChartOption()
    ├── buildNetworkChartOption()
    ├── buildServiceBarChartOption()
    └── buildErrorRpsChartOption()
          │
          ▼
  BaseChart.vue ───  echarts.init() → setOption(version-gated)
```

---

## State Management Strategy

**Pinia with shallowRef** — the core design decision:

| Data | Type | Why shallowRef |
|---|---|---|
| `metrics` | `MetricSnapshot[]` | Array of 120 objects updated every 1s — deep reactivity would create 120×8 reactive proxies per second |
| `serverNodes` | `ServerNode[]` | 6 objects updated every 5s — shallow is sufficient |
| `serviceMetrics` | `ServiceMetric[]` | 8 objects updated every 3s |
| `events` | `ActivityEvent[]` | Max 200 events, prepended — shallow ref keeps push O(1) |

**Computed getters** filter and aggregate from raw arrays:
- `filteredMetrics` — time-range sliding window filter
- `averages` — O(n) reduce across filtered window
- `filteredEvents` — severity + text search filter
- `eventCounts` — severity distribution tally

**Mutations are explicit actions** — `addMetric`, `setServerNodes`, `setError`, etc. No direct state manipulation outside stores.

---

## Rendering Optimization Decisions

### 1. Version-Gated Chart Updates

**Problem**: `BaseChart.vue` watched `options` with `{ deep: true }`. Every 1s, `useChartData` created fresh ECharts option objects. Deep comparison of these large objects on every tick was wasteful.

**Solution**: A `chartVersion` ref increments on every `lastUpdated` change. `BaseChart.vue` watches the `version` prop (primitive, O(1) comparison) alongside a shallow watch on `options` as fallback.

```
watch(() => props.version, () => updateChart())   # O(1)
watch(() => props.options, () => updateChart(), { shallow: true })
```

### 2. Shallow Reactive State

`shallowRef` avoids wrapping each metric object in Vue reactive proxies. For 120 data points × 8 fields = 960 reactive getters/setters avoided per second. The entire array is replaced atomically — no deep change detection needed.

### 3. Sliding Window

Store enforces `maxDataPoints = 120`. On each add:
```ts
const current = [...metrics.value, metric]
if (current.length > maxDataPoints) {
  metrics.value = current.slice(current.length - maxDataPoints)
}
```
O(1) slice, bounded memory (~960 fields × 8 bytes ≈ 8KB peak).

### 4. ECharts Lazy Rendering

```ts
chartInstance.setOption(options, {
  notMerge: false,    # incremental update, not full redraw
  lazyUpdate: true,   # batch changes within same frame
  silent: true,       # suppress events during rapid updates
})
```
Plus `useDirtyRect: true` on init — ECharts only repaints changed regions.

### 5. requestAnimationFrame Counters

`AnimatedCounter.vue` uses `requestAnimationFrame` with cubic ease-out interpolation — avoids layout thrashing from rapid reactive updates on metric cards.

### 6. Lazy Component Loading

```ts
const BaseChart = defineAsyncComponent(() => import('@/components/charts/BaseChart.vue'))
```
ECharts (~1.1MB) is code-split into its own chunk, loaded only when the dashboard mounts.

---

## Data Streaming Approach

### Abstraction Layer

All data sources implement `RealtimeDataSource`:

```ts
interface RealtimeDataSource {
  readonly isRunning: boolean
  readonly isPaused: boolean
  subscribe(callbacks: StreamCallback): void
  start(): void
  pause(): void
  resume(): void
  stop(): void
  destroy(): void
}
```

The factory (`dataSourceFactory.ts`) selects implementation based on `VITE_WS_URL`:
- **Empty/undefined** → `MockRealtimeService` (built-in generator)
- **Set to WebSocket URL** → `WebSocketRealtimeService` (live connection)

### Mock Mode

Drift-based generation with realistic patterns:
- Metrics drift smoothly (±2-4% per tick) from previous values
- 5% chance of CPU spike (1.4×), 3% chance of error spike (3×)
- Weighted event severity: 35% info, 25% success, 20% warning, 15% error, 5% critical
- Simulated disconnects every 45-90 seconds
- 1% malformed payloads to test Zod validation

### WebSocket Mode

Full production-ready WebSocket client:
- JSON message routing by `type` field (`metric`, `activity`, `servers`, `service_metrics`)
- Exponential backoff reconnection: 1s → 2s → 4s → ... → 30s cap, max 10 attempts
- Pause/resume: incoming messages are ignored while paused (not queued)
- Clean teardown: intentional close vs. unexpected disconnect

### Validation Layer

Every incoming payload passes through Zod `safeParse` before reaching the store:
- `validateMetricSnapshot` — 8 fields, numeric bounds, required
- `validateActivityEvent` — severity enum, string requirements
- `validateServerNodes` — array validation with per-item filtering
- `validateServiceMetrics` — array validation with per-item filtering

Invalid items are filtered out and logged via the structured logger. The UI never crashes from bad data.

---

## Trade-Offs Made

| Decision | Trade-Off | Rationale |
|---|---|---|
| **Mock-first, not real WebSocket by default** | Must configure `VITE_WS_URL` for live data | Zero-config dev experience. Mock data is more predictable for testing and demo. The adapter interface makes swapping trivial. |
| **`shallowRef` over deep reactive** | Direct array mutation must be explicit (no `push` reactivity) | 10-40× faster for high-frequency array updates. The ergonomic cost is low — one `metrics.value = [...metrics.value, item]` per second. |
| **Pinia over TanStack Query / RxJS** | No built-in request deduplication or observable operators | Pinia is the official Vue state manager — simpler mental model, first-class devtools, zero additional dependencies. Stream data is push-based, not fetch-based, so query libraries add no value. |
| **ECharts over D3 / Canvas** | Larger bundle (1.1MB), less customizability | ECharts provides production-ready interactivity (tooltip, zoom, legend toggle, dual axes) out of the box. Custom D3 implementations would take weeks to match. Code-split via `defineAsyncComponent`. |
| **Sliding window (120 points) over virtualization** | Data older than 2 minutes at 1s interval is discarded | 120 points × 4 charts = manageable DOM/GPU memory. Real monitoring dashboards don't need infinite history — that's what logs are for. |
| **Version-gated updates over deep watch** | Must manually increment `chartVersion` | O(1) comparison vs O(n) deep equality. The version increment is automatic via `watch(lastUpdated)`, so no manual bookkeeping. |
| **Provide/inject over global singleton** | One more abstraction layer to understand | Prevents duplicate stream instances when composable is used in multiple components. Clean lifecycle tied to App.vue mount/unmount. |
| **CSS transitions over JS animations** | Less control over complex sequences | Transitions are GPU-accelerated and don't block the main thread. For the transitions used (fade, slide, list), CSS is sufficient and faster. |
| **No state persistence (localStorage only for theme)** | Full dashboard state lost on refresh | Mock data regenerates instantly — no state worth persisting. Real WebSocket mode would reconnect and repopulate. Theme preference is persisted because it's user-specific. |
| **Sentry via dynamic CDN loading** | Extra latency on first error report (script must load) | Avoids adding Sentry to the initial bundle. Only loads when `VITE_SENTRY_DSN` is configured and `VITE_APP_ENV=production`. |

---

## Testing Strategy

| Layer | Tool | Scope | Count |
|---|---|---|---|
| **Unit** | Vitest | Stores, validators, formatters, logger | 70 tests |
| **Component** | Vue Test Utils | BaseChart, MetricCard, StatusIndicator, AnimatedCounter | 4 files |
| **E2E** | Playwright | Full dashboard: charts, filters, theme, palette | 10 tests |
| **Type** | tsc --noEmit | Full TypeScript strict mode | 0 errors |
| **Bundle** | rollup-plugin-visualizer | Chunk size analysis | dist/stats.html |

## CI/CD

GitHub Actions (`.github/workflows/ci.yml`) runs on every push/PR:
- **TypeScript check** — `tsc --noEmit`
- **Unit tests** — `vitest run --coverage`
- **E2E tests** — Playwright chromium
- **Production build** — `vite build` + artifact

## PWA

Service worker auto-generated by `vite-plugin-pwa`:
- Precaches all static assets (15 entries, ~2.4MB)
- Runtime caching for API routes (`NetworkFirst`, 50 entries, 5min TTL)
- Standalone manifest (installable)
- Auto-update on new deployment

> **Note**: If you encounter peer dependency conflicts during `npm install`, use `npm install --legacy-peer-deps`. The `@vitest/coverage-v8` package may require this flag depending on your Node.js version.

## Scripts Reference

```bash
npm run dev              # Vite dev server
npm run build            # TypeScript check + production build
npm run preview          # Preview production build
npm test                 # Run unit tests
npm run test:watch       # Watch mode
npm run test:coverage    # With coverage report
npm run test:e2e         # Playwright E2E tests
npm run typecheck        # tsc --noEmit
npm run analyze          # Build + bundle visualization
```
