"use client";

import type { TransformedStock } from "@/lib/types";

interface Props {
  data: TransformedStock;
}

function formatPrice(n: number) {
  return n.toLocaleString("ko-KR");
}

function VolumeBadge({ trend }: { trend: "HOT" | "NORMAL" | "COLD" }) {
  const map = {
    HOT: { label: "거래량 폭발 🔥", cls: "bg-red-100 text-red-600" },
    NORMAL: { label: "거래량 보통", cls: "bg-gray-100 text-gray-600" },
    COLD: { label: "거래량 한산 🧊", cls: "bg-blue-100 text-blue-600" },
  };
  const v = map[trend];
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${v.cls}`}>
      {v.label}
    </span>
  );
}

export default function LiveStatusSection({ data }: Props) {
  const { raw, weightClass, pricePosition, foreignerStatus, institutionStatus } = data;
  const isUp = raw.changeRate >= 0;
  const changeColor = isUp ? "text-red-500" : "text-blue-500";
  const changePrefix = isUp ? "+" : "";

  const posRatio = Math.min(100, Math.max(0, pricePosition.ratio));
  const sliderColor =
    pricePosition.color === "green"
      ? "bg-emerald-400"
      : pricePosition.color === "yellow"
      ? "bg-yellow-400"
      : "bg-red-400";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-5">
      {/* 헤더: 종목명 + 가격 */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-400 font-medium">{raw.ticker}</p>
            <h2 className="text-xl font-bold text-gray-900">{raw.name}</h2>
          </div>
          <VolumeBadge trend={raw.volumeTrend} />
        </div>

        <div className="mt-2 flex items-end gap-2">
          <span className="text-3xl font-extrabold text-gray-900">
            {formatPrice(raw.currentPrice)}원
          </span>
          <span className={`text-base font-bold mb-0.5 ${changeColor}`}>
            {changePrefix}{raw.changeRate.toFixed(2)}%
          </span>
        </div>

        {/* 체급 뱃지 */}
        <div className="mt-2 inline-flex items-center gap-1.5 bg-gray-50 rounded-xl px-3 py-1.5">
          <span className="text-lg">{weightClass.emoji}</span>
          <div>
            <p className="text-xs font-bold text-gray-800">{weightClass.label}</p>
            <p className="text-xs text-gray-500">{weightClass.desc}</p>
          </div>
        </div>
      </div>

      {/* 52주 주가 위치 슬라이더 */}
      <div>
        <p className="text-xs font-semibold text-gray-500 mb-2">
          52주 주가 위치 — {pricePosition.label} ({pricePosition.desc})
        </p>
        <div className="relative">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>최저 {formatPrice(raw.lowestPrice52Week)}원</span>
            <span>최고 {formatPrice(raw.highestPrice52Week)}원</span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${sliderColor}`}
              style={{ width: `${posRatio}%` }}
            />
          </div>
          <div
            className="absolute -top-0.5 w-4 h-4 rounded-full border-2 border-white shadow-md transition-all"
            style={{
              left: `calc(${posRatio}% - 8px)`,
              top: "14px",
              backgroundColor:
                pricePosition.color === "green"
                  ? "#34d399"
                  : pricePosition.color === "yellow"
                  ? "#fbbf24"
                  : "#f87171",
            }}
          />
          <p className="text-center text-xs font-bold mt-3 text-gray-600">
            현재 {posRatio.toFixed(0)}% 위치
          </p>
        </div>
      </div>

      {/* 수급 이모지 보드 */}
      <div>
        <p className="text-xs font-semibold text-gray-500 mb-2">큰손 수급 현황</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-400 mb-1">외국인</p>
            <p className="text-xl">{foreignerStatus.emoji}</p>
            <p className="text-xs font-medium text-gray-700 mt-1 leading-snug">
              {foreignerStatus.label}
            </p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-400 mb-1">기관</p>
            <p className="text-xl">{institutionStatus.emoji}</p>
            <p className="text-xs font-medium text-gray-700 mt-1 leading-snug">
              {institutionStatus.label}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
