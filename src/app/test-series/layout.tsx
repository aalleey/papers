import type { Metadata } from "next";
import "./test-series.css";

export const metadata: Metadata = {
  title: "PaperWala Test Series 2027 – Ready Board-Pattern Test Series & Schedule Maker",
  description:
    "Generate chapter-wise, half-book, full-book, and scheduled board-pattern test series in bilingual English and Urdu Nastaliq for Class 9, Class 10, 1st Year, and 2nd Year.",
};

export default function TestSeriesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="ts-root">{children}</div>;
}
