import React from "react";
import type { Metadata } from "next";
import { TestSeriesApp } from "@/components/test-series/TestSeriesApp";

export const metadata: Metadata = {
  title: "PaperWala Test Series 2027 — Free Demo & Board Pattern Tests",
  description:
    "Standalone PaperWala Test Series 2027 portal for Class 9, Class 10, 1st Year & 2nd Year. Open free bilingual English + Urdu Nastaliq tests, MCQ banks, and custom test schedules.",
  alternates: {
    canonical: "/test-series",
  },
};

export default function TestSeriesPage() {
  return <TestSeriesApp />;
}
