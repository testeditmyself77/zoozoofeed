import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "주주피드 — 3초 만에 읽는 주식 성적표",
  description: "초보 투자자를 위한 직관적인 주식 분석 카드",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
