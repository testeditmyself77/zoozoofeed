import type { StockData } from "./types";

const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

// Module-level crumb cache (lives for the process lifetime)
let _cookieStr = "";
let _crumb = "";
let _crumbAt = 0;
const CRUMB_TTL_MS = 25 * 60 * 1000; // 25 minutes

// Only keep Yahoo's essential auth cookies to avoid header overflow
const KEEP_COOKIES = new Set(["A1", "A1S", "A3", "GUC", "GUCS", "cmp"]);

function parseCookieHeaders(headers: Headers): string {
  const result: Record<string, string> = {};
  const raw: string[] =
    typeof (headers as unknown as { getSetCookie?: () => string[] }).getSetCookie === "function"
      ? (headers as unknown as { getSetCookie: () => string[] }).getSetCookie()
      : (headers.get("set-cookie") ?? "").split(/,(?=[^ ])/).filter(Boolean);

  for (const header of raw) {
    const eqIdx = header.indexOf("=");
    if (eqIdx === -1) continue;
    const name = header.slice(0, eqIdx).trim();
    if (!KEEP_COOKIES.has(name)) continue;
    const rest = header.slice(eqIdx + 1);
    const valueEnd = rest.search(/;/);
    const value = valueEnd === -1 ? rest.trim() : rest.slice(0, valueEnd).trim();
    result[name] = value;
  }
  return Object.entries(result)
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

async function fetchFollowingRedirects(
  url: string,
  init: RequestInit = {},
  maxRedirects = 5
): Promise<{ response: Response; cookies: string }> {
  let cookies = _cookieStr;
  let currentUrl = url;

  for (let i = 0; i <= maxRedirects; i++) {
    const res = await fetch(currentUrl, {
      ...init,
      redirect: "manual",
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        ...(cookies ? { Cookie: cookies } : {}),
        ...(init.headers ?? {}),
      },
    });

    const newCookies = parseCookieHeaders(res.headers);
    if (newCookies) {
      const merged: Record<string, string> = {};
      for (const pair of cookies.split("; ").filter(Boolean)) {
        const idx = pair.indexOf("=");
        if (idx !== -1) merged[pair.slice(0, idx)] = pair.slice(idx + 1);
      }
      for (const pair of newCookies.split("; ").filter(Boolean)) {
        const idx = pair.indexOf("=");
        if (idx !== -1) merged[pair.slice(0, idx)] = pair.slice(idx + 1);
      }
      cookies = Object.entries(merged)
        .map(([k, v]) => `${k}=${v}`)
        .join("; ");
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get("location");
      if (!location) return { response: res, cookies };
      currentUrl = location.startsWith("http")
        ? location
        : new URL(location, currentUrl).toString();
      continue;
    }

    return { response: res, cookies };
  }
  throw new Error("Too many redirects");
}

async function refreshCrumb(): Promise<void> {
  const { cookies } = await fetchFollowingRedirects(
    "https://finance.yahoo.com/quote/AAPL/"
  );
  _cookieStr = cookies;

  const crumbRes = await fetch(
    "https://query2.finance.yahoo.com/v1/test/getcrumb",
    {
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "*/*",
        ...(cookies ? { Cookie: cookies } : {}),
      },
    }
  );
  if (!crumbRes.ok) throw new Error(`Crumb fetch failed: ${crumbRes.status}`);
  const crumb = (await crumbRes.text()).trim();
  if (!crumb || crumb.includes("{")) throw new Error("Invalid crumb response");
  _crumb = crumb;
  _crumbAt = Date.now();
}

async function getCrumb(): Promise<{ crumb: string; cookies: string }> {
  if (!_crumb || Date.now() - _crumbAt > CRUMB_TTL_MS) await refreshCrumb();
  return { crumb: _crumb, cookies: _cookieStr };
}

async function yfFetch(
  path: string,
  params: Record<string, string> = {}
): Promise<unknown> {
  const { crumb, cookies } = await getCrumb();
  const url = new URL(`https://query2.finance.yahoo.com${path}`);
  url.searchParams.set("crumb", crumb);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const res = await fetch(url.toString(), {
    headers: {
      "User-Agent": BROWSER_UA,
      Accept: "application/json",
      ...(cookies ? { Cookie: cookies } : {}),
    },
  });

  if (res.status === 401) {
    // Crumb expired — refresh once and retry
    _crumb = "";
    const { crumb: newCrumb, cookies: newCookies } = await getCrumb();
    url.searchParams.set("crumb", newCrumb);
    const retry = await fetch(url.toString(), {
      headers: {
        "User-Agent": BROWSER_UA,
        Accept: "application/json",
        ...(newCookies ? { Cookie: newCookies } : {}),
      },
    });
    return retry.json();
  }

  if (!res.ok) throw new Error(`Yahoo Finance API error: ${res.status}`);
  return res.json();
}

// ─── Ticker mapping ─────────────────────────────────────────────────────────

const TICKER_MAP: Record<string, string> = {
  "005930": "005930.KS",
  "032820": "032820.KQ",
  "000660": "000660.KS",
  "035420": "035420.KS",
  "051910": "051910.KS",
  "006400": "006400.KS",
  "035720": "035720.KS",
  "068270": "068270.KS",
  "105560": "105560.KS",
  "055550": "055550.KS",
};

// 한글 종목명 → Yahoo Finance 심볼
const KO_NAME_MAP: Record<string, string> = {
  삼성전자: "005930.KS",
  "삼성전자우": "005935.KS",
  SK하이닉스: "000660.KS",
  LG에너지솔루션: "373220.KS",
  삼성바이오로직스: "207940.KS",
  현대차: "005380.KS",
  현대자동차: "005380.KS",
  기아: "000270.KS",
  셀트리온: "068270.KS",
  POSCO홀딩스: "005490.KS",
  포스코홀딩스: "005490.KS",
  LG화학: "051910.KS",
  삼성SDI: "006400.KS",
  NAVER: "035420.KS",
  네이버: "035420.KS",
  카카오: "035720.KS",
  KB금융: "105560.KS",
  신한지주: "055550.KS",
  하나금융지주: "086790.KS",
  우리금융지주: "316140.KS",
  현대모비스: "012330.KS",
  LG전자: "066570.KS",
  롯데케미칼: "011170.KS",
  SK이노베이션: "096770.KS",
  SK텔레콤: "017670.KS",
  KT: "030200.KS",
  LGU플러스: "032640.KS",
  "LG유플러스": "032640.KS",
  삼성물산: "028260.KS",
  삼성생명: "032830.KS",
  삼성화재: "000810.KS",
  고려아연: "010130.KS",
  에코프로비엠: "247540.KQ",
  에코프로: "086520.KQ",
  카카오뱅크: "323410.KS",
  카카오페이: "377300.KS",
  크래프톤: "259960.KS",
  넷마블: "251270.KS",
  엔씨소프트: "036570.KS",
  현대건설: "000720.KS",
  한국전력: "015760.KS",
  두산에너빌리티: "034020.KS",
  우리기술: "032820.KQ",
};

function toYahooTicker(input: string): string {
  // 한글 종목명 처리
  if (/[가-힣]/.test(input)) {
    const sym = KO_NAME_MAP[input.trim()];
    if (sym) return sym;
    throw new Error(`"${input}"은(는) 지원하지 않는 종목명이에요. 6자리 종목 코드로 검색해 주세요. (예: 005930)`);
  }
  if (TICKER_MAP[input]) return TICKER_MAP[input];
  if (/^\d{6}$/.test(input)) return `${input}.KS`;
  return input.toUpperCase();
}

function inferNetBuy(changeRate: number): "BUY" | "SELL" | "HOLD" {
  if (changeRate > 1.5) return "BUY";
  if (changeRate < -1.5) return "SELL";
  return "HOLD";
}

function inferVolumeTrend(
  volume: number,
  avgVolume: number
): "HOT" | "NORMAL" | "COLD" {
  if (!avgVolume) return "NORMAL";
  const ratio = volume / avgVolume;
  if (ratio >= 1.5) return "HOT";
  if (ratio <= 0.5) return "COLD";
  return "NORMAL";
}

// ─── Main fetcher ────────────────────────────────────────────────────────────

export async function fetchStockData(ticker: string): Promise<StockData> {
  const sym = toYahooTicker(ticker);

  const [chartData, summaryData] = await Promise.all([
    yfFetch(`/v8/finance/chart/${encodeURIComponent(sym)}`, {
      interval: "1d",
      range: "1y",
    }),
    yfFetch(`/v10/finance/quoteSummary/${encodeURIComponent(sym)}`, {
      modules: "summaryDetail,defaultKeyStatistics,financialData,price",
    }),
  ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chart = (chartData as any)?.chart?.result?.[0];
  if (!chart) throw new Error(`No chart data for ${sym}`);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const summary = (summaryData as any)?.quoteSummary?.result?.[0];
  const sd = summary?.summaryDetail ?? {};
  const ks = summary?.defaultKeyStatistics ?? {};
  const fd = summary?.financialData ?? {};
  const pr = summary?.price ?? {};

  const meta = chart.meta;
  const currentPrice: number = meta.regularMarketPrice ?? 0;
  const previousClose: number =
    meta.chartPreviousClose ?? meta.regularMarketPreviousClose ?? currentPrice;
  // Yahoo Finance returns changePercent as a fraction (0.038 = 3.8%)
  const changeRate: number =
    pr.regularMarketChangePercent?.raw != null
      ? pr.regularMarketChangePercent.raw * 100
      : previousClose > 0
      ? ((currentPrice - previousClose) / previousClose) * 100
      : 0;

  const marketCap: number = sd.marketCap?.raw ?? pr.marketCap?.raw ?? 0;
  const high52: number = sd.fiftyTwoWeekHigh?.raw ?? meta.fiftyTwoWeekHigh ?? currentPrice;
  const low52: number = sd.fiftyTwoWeekLow?.raw ?? meta.fiftyTwoWeekLow ?? currentPrice;

  const quotes = chart.indicators?.quote?.[0] ?? {};
  const volumes: number[] = quotes.volume ?? [];
  const volume: number = volumes[volumes.length - 1] ?? meta.regularMarketVolume ?? 0;
  const avgVolume: number =
    sd.averageVolume?.raw ?? sd.averageDailyVolume10Day?.raw ?? 0;

  // trailingPE often absent for Korean stocks — fallback to forwardPE
  const per: number =
    ks.trailingPE?.raw ?? sd.trailingPE?.raw ?? ks.forwardPE?.raw ?? 0;
  const pbr: number = ks.priceToBook?.raw ?? 0;
  const dividendYield: number = (sd.dividendYield?.raw ?? 0) * 100;
  const debtRatio: number = (fd.debtToEquity?.raw ?? 0);
  const netProfitGrowth: number = (fd.earningsGrowth?.raw ?? 0) * 100;

  const longName: string =
    pr.longName ?? meta.longName ?? meta.shortName ?? ticker;

  return {
    ticker,
    name: longName,
    currentPrice,
    changeRate,
    categorySummary: longName,
    marketCap,
    per,
    pbr,
    dividendYield,
    netProfitGrowth,
    debtRatio,
    highestPrice52Week: high52,
    lowestPrice52Week: low52,
    foreignerNetBuy: inferNetBuy(changeRate),
    institutionNetBuy: inferNetBuy(-changeRate * 0.4),
    volumeTrend: inferVolumeTrend(volume, avgVolume),
  };
}
