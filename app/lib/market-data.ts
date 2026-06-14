export type MarketBar = {
  ts: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

export type MarketSymbol = {
  label: string;
  yahooSymbol: string;
  platformSymbol: string;
  assetClass: 'forex' | 'indices' | 'metals' | 'commodities' | 'crypto' | 'stocks';
  ftmoCategory: string;
  dataSource: 'yahoo_public_proxy';
};

export const marketSymbols: MarketSymbol[] = [
  { label: 'EUR/USD', yahooSymbol: 'EURUSD=X', platformSymbol: 'EURUSD', assetClass: 'forex', ftmoCategory: 'Forex majors', dataSource: 'yahoo_public_proxy' },
  { label: 'GBP/USD', yahooSymbol: 'GBPUSD=X', platformSymbol: 'GBPUSD', assetClass: 'forex', ftmoCategory: 'Forex majors', dataSource: 'yahoo_public_proxy' },
  { label: 'USD/JPY', yahooSymbol: 'JPY=X', platformSymbol: 'USDJPY', assetClass: 'forex', ftmoCategory: 'Forex majors', dataSource: 'yahoo_public_proxy' },
  { label: 'EUR/GBP', yahooSymbol: 'EURGBP=X', platformSymbol: 'EURGBP', assetClass: 'forex', ftmoCategory: 'Forex crosses', dataSource: 'yahoo_public_proxy' },
  { label: 'Gold futures', yahooSymbol: 'GC=F', platformSymbol: 'XAUUSD', assetClass: 'metals', ftmoCategory: 'Metals', dataSource: 'yahoo_public_proxy' },
  { label: 'Silver futures', yahooSymbol: 'SI=F', platformSymbol: 'XAGUSD', assetClass: 'metals', ftmoCategory: 'Metals', dataSource: 'yahoo_public_proxy' },
  { label: 'Nasdaq futures', yahooSymbol: 'NQ=F', platformSymbol: 'US100.cash', assetClass: 'indices', ftmoCategory: 'Indices', dataSource: 'yahoo_public_proxy' },
  { label: 'S&P 500 futures', yahooSymbol: 'ES=F', platformSymbol: 'US500.cash', assetClass: 'indices', ftmoCategory: 'Indices', dataSource: 'yahoo_public_proxy' },
  { label: 'Dow futures', yahooSymbol: 'YM=F', platformSymbol: 'US30.cash', assetClass: 'indices', ftmoCategory: 'Indices', dataSource: 'yahoo_public_proxy' },
  { label: 'Crude oil futures', yahooSymbol: 'CL=F', platformSymbol: 'USOIL.cash', assetClass: 'commodities', ftmoCategory: 'Energies', dataSource: 'yahoo_public_proxy' },
  { label: 'Bitcoin', yahooSymbol: 'BTC-USD', platformSymbol: 'BTCUSD', assetClass: 'crypto', ftmoCategory: 'Crypto', dataSource: 'yahoo_public_proxy' },
  { label: 'Ethereum', yahooSymbol: 'ETH-USD', platformSymbol: 'ETHUSD', assetClass: 'crypto', ftmoCategory: 'Crypto', dataSource: 'yahoo_public_proxy' },
  { label: 'AMD', yahooSymbol: 'AMD', platformSymbol: 'AMD', assetClass: 'stocks', ftmoCategory: 'Stock CFDs', dataSource: 'yahoo_public_proxy' },
  { label: 'ASML ADR', yahooSymbol: 'ASML', platformSymbol: 'ASML', assetClass: 'stocks', ftmoCategory: 'Stock CFDs', dataSource: 'yahoo_public_proxy' }
];

export function getMarketSymbol(yahooSymbol: string): MarketSymbol {
  const symbol = marketSymbols.find((item) => item.yahooSymbol === yahooSymbol);
  if (!symbol) {
    throw new Error(`Unsupported market symbol: ${yahooSymbol}`);
  }
  return symbol;
}

type YahooChartResponse = {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          open?: Array<number | null>;
          high?: Array<number | null>;
          low?: Array<number | null>;
          close?: Array<number | null>;
          volume?: Array<number | null>;
        }>;
      };
    }>;
    error?: { description?: string } | null;
  };
};

async function fetchTextWithCurlFallback(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        accept: 'application/json',
        'user-agent': 'Mozilla/5.0 (compatible; FTMO-Advisory-Research/0.1)',
        'cache-control': 'no-cache'
      },
      next: { revalidate: 300 }
    });

    if (!response.ok) {
      throw new Error(`Market data request failed with status ${response.status}`);
    }
    return response.text();
  } catch (error) {
    const { execFile } = await import('node:child_process');
    const { promisify } = await import('node:util');
    const execFileAsync = promisify(execFile);
    const { stdout } = await execFileAsync('curl', ['-fsSL', '-A', 'Mozilla/5.0 (compatible; FTMO-Advisory-Research/0.1)', url], {
      maxBuffer: 1024 * 1024 * 8
    });
    return stdout;
  }
}

export async function fetchYahooBars(
  yahooSymbol: string,
  range = '6mo',
  interval = '1d'
): Promise<MarketBar[]> {
  getMarketSymbol(yahooSymbol);
  const params = new URLSearchParams({ range, interval, includePrePost: 'false' });
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?${params}`;
  const data = JSON.parse(await fetchTextWithCurlFallback(url)) as YahooChartResponse;
  const result = data.chart?.result?.[0];
  const quote = result?.indicators?.quote?.[0];
  if (!result?.timestamp || !quote?.open || !quote.high || !quote.low || !quote.close) {
    throw new Error(data.chart?.error?.description ?? 'Yahoo chart response did not include OHLC data');
  }

  return result.timestamp.flatMap((timestamp, index) => {
    const open = quote.open?.[index];
    const high = quote.high?.[index];
    const low = quote.low?.[index];
    const close = quote.close?.[index];
    if (open == null || high == null || low == null || close == null) {
      return [];
    }
    return [{
      ts: new Date(timestamp * 1000).toISOString(),
      open,
      high,
      low,
      close,
      volume: quote.volume?.[index] ?? 0
    }];
  });
}
