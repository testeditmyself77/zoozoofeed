import { NextResponse } from "next/server";
import { fetchStockData } from "@/lib/yahoo";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get("ticker");

  if (!ticker) {
    return NextResponse.json({ error: "ticker is required" }, { status: 400 });
  }

  try {
    const data = await fetchStockData(ticker.trim());
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "종목 데이터를 불러오지 못했어요.";
    console.error(`[stock/route] ticker="${ticker}"`, err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
