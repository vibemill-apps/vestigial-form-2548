"use client";

import { useState, useRef, useMemo, useCallback } from "react";
import type { MoodEntry } from "@/lib/data";

interface ChartProps {
  data: MoodEntry[];
}

const WIDTH = 800;
const HEIGHT = 400;
const PADDING = { top: 20, right: 20, bottom: 30, left: 50 };
const CHART_W = WIDTH - PADDING.left - PADDING.right;
const CHART_H = HEIGHT - PADDING.top - PADDING.bottom;

// Scale helpers
const xScale = (index: number, total: number) =>
  PADDING.left + (index / Math.max(total - 1, 1)) * CHART_W;

const yScale = (score: number) => {
  // map -1..1 to CHART_H..0
  return PADDING.top + CHART_H - ((score + 1) / 2) * CHART_H;
};

export function Chart({ data }: ChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const total = data.length;

  // Build path strings
  const linePath = useMemo(() => {
    if (total === 0) return "";
    return data
      .map((d, i) => {
        const x = xScale(i, total);
        const y = yScale(d.score);
        return `${i === 0 ? "M" : "L"}${x},${y}`;
      })
      .join(" ");
  }, [data, total]);

  const areaPath = useMemo(() => {
    if (total === 0) return "";
    const firstX = xScale(0, total);
    const lastX = xScale(total - 1, total);
    const bottomY = yScale(-1);
    const topPart = data
      .map((d, i) => {
        const x = xScale(i, total);
        const y = yScale(d.score);
        return `${i === 0 ? "M" : "L"}${x},${y}`;
      })
      .join(" ");
    return `${topPart} L${lastX},${bottomY} L${firstX},${bottomY} Z`;
  }, [data, total]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!svgRef.current) return;
      const rect = svgRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left - PADDING.left;
      const ratio = Math.min(Math.max(mouseX / CHART_W, 0), 1);
      const index = Math.round(ratio * (total - 1));
      setHoveredIndex(index);
    },
    [total]
  );

  const handleMouseLeave = () => setHoveredIndex(null);

  // Y-axis ticks
  const yTicks = [-1, -0.5, 0, 0.5, 1];

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full h-full"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Gradient for area */}
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#6366f1" stopOpacity={0.05} />
        </linearGradient>
      </defs>

      {/* Y-axis grid lines */}
      {yTicks.map((tick) => {
        const y = yScale(tick);
        return (
          <g key={tick}>
            <line
              x1={PADDING.left}
              y1={y}
              x2={WIDTH - PADDING.right}
              y2={y}
              stroke="#e5e7eb"
              strokeWidth={1}
            />
            <text
              x={PADDING.left - 8}
              y={y + 4}
              textAnchor="end"
              className="text-[10px] fill-gray-400"
            >
              {tick}
            </text>
          </g>
        );
      })}

      {/* Area */}
      <path d={areaPath} fill="url(#areaGrad)" />

      {/* Line */}
      <path
        d={linePath}
        fill="none"
        stroke="#6366f1"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Data points */}
      {data.map((d, i) => {
        const x = xScale(i, total);
        const y = yScale(d.score);
        const isHovered = i === hoveredIndex;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={isHovered ? 5 : 2}
            fill={isHovered ? "#6366f1" : "#6366f1"}
            stroke={isHovered ? "#fff" : "none"}
            strokeWidth={isHovered ? 2 : 0}
            className="transition-all duration-100"
          />
        );
      })}

      {/* Tooltip */}
      {hoveredIndex !== null && data[hoveredIndex] && (
        <g>
          <rect
            x={xScale(hoveredIndex, total) - 40}
            y={yScale(data[hoveredIndex].score) - 30}
            width={80}
            height={22}
            rx={4}
            fill="#1f2937"
            opacity={0.9}
          />
          <text
            x={xScale(hoveredIndex, total)}
            y={yScale(data[hoveredIndex].score) - 15}
            textAnchor="middle"
            className="text-[10px] fill-white"
          >
            {data[hoveredIndex].date} {data[hoveredIndex].score.toFixed(1)}
          </text>
        </g>
      )}

      {/* X-axis label */}
      <text
        x={WIDTH / 2}
        y={HEIGHT - 5}
        textAnchor="middle"
        className="text-[10px] fill-gray-400"
      >
        Date
      </text>

      {/* Y-axis label */}
      <text
        x={10}
        y={HEIGHT / 2}
        textAnchor="middle"
        transform={`rotate(-90, 10, ${HEIGHT / 2})`}
        className="text-[10px] fill-gray-400"
      >
        Sentiment
      </text>
    </svg>
  );
}
