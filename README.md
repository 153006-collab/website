# FTMO-constrained trading advice webapp

This repository contains an advisory-first FTMO trading dashboard. It is designed to show
risk-gated trade suggestions, blocked reasons, strategy definitions, chart snapshots, and
backtest summaries without enabling trade execution.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## API endpoints

- `GET /api/advice` - ranked approved/blocked advice objects with FTMO risk context.
- `GET /api/strategies` - strategy registry used by the scanner/backtest layers.
- `GET /api/backtests` - event-driven backtest summary data.

## Python strategy tooling

```bash
python -m pip install -e .
ftmo-strategies
python -m pytest
```

## Safety stance

Execution is off by default. The current app is an advisory MVP with mock symbol and candidate data.
A real production connection should use a local/user-managed MT5 bridge and must run a fresh risk check
before any order action.


## Real market research endpoints

These endpoints fetch delayed/public Yahoo chart data and run a deterministic research signal/backtest:

- `GET /api/market/advice?symbol=EURUSD=X`
- `GET /api/market/backtest?symbol=EURUSD=X`

Supported symbols in the MVP are `EURUSD=X`, `GC=F`, `NQ=F`, and `BTC-USD`.
These endpoints are for research/advisory output only and do not place orders.

## Constant live scanner

The dashboard includes a constant live scanner panel that can poll every 30 seconds.
It calls:

- `GET /api/market/live-scan`

The MVP scans a broad FTMO-style universe through delayed Yahoo public proxies. For exact **all FTMO instruments**
in production, connect a local/user-managed MT5 terminal and replace/extend the public proxy registry with dynamic
`symbols_get()` discovery from the user's FTMO platform.
