import type { StockData, TransformedStock } from "./types";

function getWeightClass(marketCap: number) {
  const trillion = 1_000_000_000_000;
  if (marketCap >= 100 * trillion) {
    return {
      emoji: "🥊",
      label: "헤비급 대기업",
      desc: "대한민국에서 가장 무거운 체급! 망할 염려 제로.",
    };
  }
  if (marketCap >= trillion) {
    return {
      emoji: "🤼",
      label: "미들급 중견기업",
      desc: "탄탄한 체급을 가진 허리 역할의 기업이에요.",
    };
  }
  return {
    emoji: "🪶",
    label: "플라이급 소형주",
    desc: "세력이나 시장 바람에 따라 주가가 쉽게 출렁여요.",
  };
}

function getPricePosition(
  current: number,
  low52: number,
  high52: number
) {
  if (high52 === low52) {
    return { ratio: 50, label: "허리 수준", desc: "적정 자리", color: "yellow" };
  }
  const ratio = ((current - low52) / (high52 - low52)) * 100;
  if (ratio <= 30) {
    return { ratio, label: "무릎 이하", desc: "안전한 자리", color: "green" };
  }
  if (ratio <= 70) {
    return { ratio, label: "허리 수준", desc: "적정 자리", color: "yellow" };
  }
  return { ratio, label: "어깨 위", desc: "고점 부담 자리", color: "red" };
}

function getNetBuyStatus(status: "BUY" | "SELL" | "HOLD") {
  const map = {
    BUY: { emoji: "🔥", label: "격렬하게 사는 중 (든든해요)" },
    SELL: { emoji: "👎", label: "탈출하는 중 (주의하세요)" },
    HOLD: { emoji: "👀", label: "눈치 보며 관망 중" },
  };
  return map[status];
}

function getPerGrade(per: number) {
  if (per <= 0) return { label: "적자", color: "red", desc: "현재 수익 없음" };
  if (per <= 10) return { label: "🟢 저평가", color: "green", desc: "10배 이하 → 저렴해요!" };
  if (per <= 20) return { label: "🟡 적정", color: "yellow", desc: "10~20배 → 보통이에요" };
  return { label: "🔴 고평가", color: "red", desc: "20배 초과 → 비싸요" };
}

function getPbrGrade(pbr: number) {
  if (pbr <= 0) return { label: "데이터 없음", color: "gray", desc: "-" };
  if (pbr <= 1) return { label: "🟢 장부가 이하", color: "green", desc: "1 이하 → 청산가치보다 싸요" };
  if (pbr <= 2) return { label: "🟡 적정", color: "yellow", desc: "1~2배 → 무난해요" };
  return { label: "🔴 고PBR", color: "red", desc: "2배 초과 → 프리미엄 가격" };
}

function getDebtGrade(debtRatio: number) {
  if (debtRatio <= 100) return { label: "🟢 탄탄", color: "green" };
  if (debtRatio <= 200) return { label: "🟡 보통", color: "yellow" };
  return { label: "🔴 위험", color: "red" };
}

function getDividendGrade(dividendYield: number) {
  if (dividendYield >= 3) return { label: "🟢 배당 우수", color: "green" };
  if (dividendYield >= 1) return { label: "🟡 배당 보통", color: "yellow" };
  return { label: "🔴 배당 낮음", color: "red" };
}

export function transformStock(data: StockData): TransformedStock {
  return {
    raw: data,
    weightClass: getWeightClass(data.marketCap),
    pricePosition: getPricePosition(
      data.currentPrice,
      data.lowestPrice52Week,
      data.highestPrice52Week
    ),
    foreignerStatus: getNetBuyStatus(data.foreignerNetBuy),
    institutionStatus: getNetBuyStatus(data.institutionNetBuy),
    perGrade: getPerGrade(data.per),
    pbrGrade: getPbrGrade(data.pbr),
    debtGrade: getDebtGrade(data.debtRatio),
    dividendGrade: getDividendGrade(data.dividendYield),
  };
}
