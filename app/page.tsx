"use client";

import { useState } from "react";
import { Chart } from "@/lib/components/Chart";
import { moodData, semesterStart, semesterEnd } from "@/lib/data";

export default function HomePage() {
  const [period, setPeriod] = useState<"1W" | "1M" | "3M" | "All">("1M");

  const filterData = () => {
    const now = new Date();
    let start: Date;
    switch (period) {
      case "1W":
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "1M":
        start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case "3M":
        start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case "All":
      default:
        start = new Date(semesterStart);
    }
    return moodData.filter((d) => new Date(d.date) >= start);
  };

  const filteredData = filterData();

  return (
    <main className="min-h-screen flex flex-col items-center px-5 py-6 bg-gray-50">
      <div className="w-full max-w-5xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Semester Mood Tracker
        </h1>
        <p className="mt-2 text-gray-600 text-sm">
          Daily sentiment scores from your journal entries. Hover points to
          see details. Spikes before exams and dips after breaks are normal –
          look for prolonged trends.
        </p>

        {/* Period selector */}
        <div className="flex gap-2 mt-4">
          {(["1W", "1M", "3M", "All"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded text-sm font-medium transition ${
                period === p
                  ? "bg-indigo-600 text-white shadow"
                  : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-100"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Chart */}
        <div className="mt-6 bg-white rounded-xl shadow-sm p-4 h-[70vh] min-h-[400px]">
          <Chart data={filteredData} />
        </div>

        {/* Context row */}
        <div className="mt-4 flex flex-wrap justify-between text-xs text-gray-400">
          <span>
            {semesterStart} – {semesterEnd}
          </span>
          <span>Last updated: {new Date().toLocaleString()}</span>
          <span>Source: self-reported journal entries</span>
        </div>
      </div>
    </main>
  );
}
// good enough
// idk
// works
