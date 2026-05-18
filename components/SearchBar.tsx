"use client";

import { Search } from "lucide-react";
import { useState } from "react";

interface Props {
  onSearch: (ticker: string) => void;
  loading: boolean;
}

const QUICK_PICKS = [
  { label: "삼성전자", ticker: "005930" },
  { label: "우리기술", ticker: "032820" },
  { label: "SK하이닉스", ticker: "000660" },
  { label: "NAVER", ticker: "035420" },
];

export default function SearchBar({ onSearch, loading }: Props) {
  const [value, setValue] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (value.trim()) onSearch(value.trim());
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="종목명 또는 코드 입력 (예: 005930)"
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-3 bg-blue-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50"
        >
          {loading ? "..." : "검색"}
        </button>
      </form>

      <div className="flex gap-2 mt-3 flex-wrap">
        {QUICK_PICKS.map((p) => (
          <button
            key={p.ticker}
            onClick={() => onSearch(p.ticker)}
            disabled={loading}
            className="px-3 py-1.5 rounded-full bg-gray-100 text-xs font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors disabled:opacity-50"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
