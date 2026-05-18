"use client";

import type { TransformedStock } from "@/lib/types";

interface Props {
  data: TransformedStock;
}

function colorClass(color: string) {
  if (color === "green") return "text-emerald-600 bg-emerald-50";
  if (color === "yellow") return "text-yellow-600 bg-yellow-50";
  if (color === "red") return "text-red-500 bg-red-50";
  return "text-gray-500 bg-gray-50";
}

function PerGauge({ per, grade }: { per: number; grade: { label: string; color: string; desc: string } }) {
  const clampedPer = Math.min(per, 60);
  const maxPer = 60;
  const fillPct = per <= 0 ? 0 : (clampedPer / maxPer) * 100;
  const barColor =
    grade.color === "green"
      ? "bg-emerald-400"
      : grade.color === "yellow"
      ? "bg-yellow-400"
      : "bg-red-400";

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-500">PER (가격/이익 비율)</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${colorClass(grade.color)}`}>
          {grade.label}
        </span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${fillPct}%` }}
        />
      </div>
      <div className="flex justify-between items-center">
        <p className="text-xs text-gray-400">{grade.desc}</p>
        <p className="text-xs font-semibold text-gray-700">
          {per <= 0 ? "적자" : `${per.toFixed(1)}배`}
        </p>
      </div>
    </div>
  );
}

interface RowProps {
  label: string;
  sublabel?: string;
  value: string;
  grade: string;
  color: string;
  desc?: string;
}

function Row({ label, sublabel, value, grade, color, desc }: RowProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
      <div>
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        {sublabel && <p className="text-xs text-gray-400">{sublabel}</p>}
        {desc && <p className="text-xs text-gray-400 mt-0.5">{desc}</p>}
      </div>
      <div className="text-right">
        <p className="text-sm font-bold text-gray-900">{value}</p>
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${colorClass(color)}`}
        >
          {grade}
        </span>
      </div>
    </div>
  );
}

function formatMarketCap(cap: number) {
  const trillion = 1_000_000_000_000;
  const billion = 100_000_000;
  if (cap >= trillion) return `${(cap / trillion).toFixed(1)}조원`;
  if (cap >= billion) return `${(cap / billion).toFixed(0)}억원`;
  return `${cap.toLocaleString("ko-KR")}원`;
}

export default function FinancialReportCard({ data }: Props) {
  const { raw, perGrade, pbrGrade, debtGrade, dividendGrade, weightClass } = data;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-5">
      <div className="flex items-center gap-2">
        <span className="text-lg">📋</span>
        <h3 className="font-bold text-gray-900">주주피드 성적표</h3>
      </div>

      {/* 정체 */}
      <div className="bg-blue-50 rounded-xl p-3">
        <p className="text-xs text-blue-400 font-semibold mb-1">이 기업의 정체</p>
        <p className="text-sm font-bold text-blue-900">
          {weightClass.emoji} {weightClass.label} — {raw.categorySummary}
        </p>
      </div>

      {/* PER 게이지 */}
      <PerGauge per={raw.per} grade={perGrade} />

      {/* 테이블 항목들 */}
      <div className="divide-y divide-gray-50">
        <Row
          label="안전장부 (PBR)"
          sublabel="장부가 대비 주가 비율"
          value={raw.pbr <= 0 ? "-" : `${raw.pbr.toFixed(2)}배`}
          grade={pbrGrade.label}
          color={pbrGrade.color}
          desc={pbrGrade.desc}
        />
        <Row
          label="배당 수익률"
          sublabel="1년 배당 / 주가"
          value={raw.dividendYield <= 0 ? "배당 없음" : `${raw.dividendYield.toFixed(2)}%`}
          grade={dividendGrade.label}
          color={dividendGrade.color}
        />
        <Row
          label="부채비율"
          sublabel="남의 돈 의존도"
          value={raw.debtRatio <= 0 ? "-" : `${raw.debtRatio.toFixed(0)}%`}
          grade={debtGrade.label}
          color={debtGrade.color}
        />
        <Row
          label="시가총액"
          sublabel="기업 전체 몸값"
          value={formatMarketCap(raw.marketCap)}
          grade={weightClass.label}
          color="gray"
        />
        {raw.netProfitGrowth !== 0 && (
          <Row
            label="영업이익 성장률"
            sublabel="전년 대비 이익 변화"
            value={`${raw.netProfitGrowth > 0 ? "+" : ""}${raw.netProfitGrowth.toFixed(1)}%`}
            grade={raw.netProfitGrowth > 0 ? "🟢 성장 중" : "🔴 감소 중"}
            color={raw.netProfitGrowth > 0 ? "green" : "red"}
          />
        )}
      </div>
    </div>
  );
}
