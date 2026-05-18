"use client";

import { useState } from "react";
import SearchBar from "@/components/SearchBar";
import LiveStatusSection from "@/components/LiveStatusSection";
import FinancialReportCard from "@/components/FinancialReportCard";
import ActionGroup from "@/components/ActionGroup";
import { transformStock } from "@/lib/transform";
import type { StockData, TransformedStock } from "@/lib/types";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TransformedStock | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(ticker: string) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/stock?ticker=${encodeURIComponent(ticker)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "알 수 없는 오류");
      setResult(transformStock(json as StockData));
    } catch (e) {
      setError(e instanceof Error ? e.message : "오류가 발생했어요.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 py-6 px-4">
      <div className="max-w-md mx-auto space-y-4">
        {/* 헤더 */}
        <div className="text-center mb-2">
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            주주피드 🐧
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            3초 만에 읽는 나만의 주식 성적표
          </p>
        </div>

        {/* 검색바 */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <SearchBar onSearch={handleSearch} loading={loading} />
        </div>

        {/* 로딩 */}
        {loading && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
            <div className="text-4xl animate-bounce mb-3">📊</div>
            <p className="text-sm text-gray-500 font-medium">
              데이터를 가져오는 중이에요...
            </p>
          </div>
        )}

        {/* 에러 */}
        {error && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-center">
            <p className="text-sm text-red-500 font-medium">⚠️ {error}</p>
          </div>
        )}

        {/* 결과 카드 */}
        {result && !loading && (
          <>
            <LiveStatusSection data={result} />
            <FinancialReportCard data={result} />
            <ActionGroup data={result} />
            <p className="text-center text-xs text-gray-400 pb-4">
              데이터 출처: Yahoo Finance · 투자 참고용이며 투자 권유가 아닙니다.
            </p>
          </>
        )}

        {/* 초기 안내 */}
        {!result && !loading && !error && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center space-y-3">
            <div className="text-5xl">🔍</div>
            <p className="text-sm font-semibold text-gray-700">
              궁금한 종목을 검색해 보세요
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              종목명이나 6자리 종목 코드를 입력하면<br />
              초보자도 바로 이해하는 성적표를 만들어 드려요.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
