"use client";

import { Star, Share2 } from "lucide-react";
import { useState } from "react";
import type { TransformedStock } from "@/lib/types";

interface Props {
  data: TransformedStock;
}

export default function ActionGroup({ data }: Props) {
  const [starred, setStarred] = useState(false);
  const [shared, setShared] = useState(false);

  function handleShare() {
    const { raw, weightClass, pricePosition } = data;
    const text =
      `📊 주주피드 분석 결과\n` +
      `종목: ${raw.name} (${raw.ticker})\n` +
      `현재가: ${raw.currentPrice.toLocaleString("ko-KR")}원 (${raw.changeRate >= 0 ? "+" : ""}${raw.changeRate.toFixed(2)}%)\n` +
      `체급: ${weightClass.emoji} ${weightClass.label}\n` +
      `주가 위치: ${pricePosition.label} (${pricePosition.ratio.toFixed(0)}%)\n` +
      `PER: ${raw.per <= 0 ? "적자" : raw.per.toFixed(1) + "배"} | PBR: ${raw.pbr.toFixed(2)}배\n` +
      `\n주주피드에서 확인하세요!`;

    if (navigator.share) {
      navigator.share({ title: `${raw.name} 주주피드 분석`, text }).catch(() => {});
    } else {
      navigator.clipboard.writeText(text).then(() => {
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      });
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        onClick={handleShare}
        className="flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500 text-white text-sm font-bold shadow-sm active:scale-95 transition-transform"
      >
        <Share2 size={16} />
        {shared ? "복사됨!" : "스토리에 공유"}
      </button>

      <button
        onClick={() => setStarred((s) => !s)}
        className={`flex items-center justify-center gap-2 py-3.5 rounded-xl text-sm font-bold shadow-sm border active:scale-95 transition-all ${
          starred
            ? "bg-yellow-400 border-yellow-400 text-white"
            : "bg-white border-gray-200 text-gray-700"
        }`}
      >
        <Star size={16} fill={starred ? "white" : "none"} />
        {starred ? "관심종목 등록됨" : "관심종목 등록"}
      </button>
    </div>
  );
}
