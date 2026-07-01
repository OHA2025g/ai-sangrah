import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Sparkles, TrendingUp, TrendingDown } from "lucide-react";
import {
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  PieChart, Pie, Cell,
} from "recharts";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { tierMeta, fmt } from "@/lib/meta";
import KpiCard from "@/components/shared/KpiCard";

const tierColors = { gold: "#059669", silver: "#4f46e5", bronze: "#d97706", not_ready: "#dc2626" };

export default function AiReadinessDashboard() {
  const { data } = useQuery({ queryKey: ["ai-stats"], queryFn: async () => (await api.get("/stats/ai-readiness")).data });
  const tiers = data?.tiers || [];
  const total = tiers.reduce((s, t) => s + (t.count || 0), 0) || 1;
  const avg = Math.round(tiers.reduce((s, t) => s + (t.avg * t.count), 0) / total);

  const radarData = [
    { m: "Metadata", v: 88 }, { m: "Documentation", v: 74 }, { m: "Schema", v: 82 },
    { m: "Labels", v: 68 }, { m: "Freshness", v: 79 }, { m: "Bias", v: 71 },
  ];

  return (
    <div>
      <PageHeader
        breadcrumbs={["Analytics", "AI Readiness"]}
        title="AI Readiness Dashboard"
        subtitle="How ready is Gujarat's data for AI consumption across metadata, quality, labels and freshness."
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="surface p-5">
          <div className="text-xs text-slate-500 uppercase tracking-widest">Overall AI Score</div>
          <div className="kpi-value text-5xl mt-2 text-emerald-700">{avg}</div>
          <div className="text-xs text-emerald-700 mt-1 flex items-center gap-1"><TrendingUp size={12} /> +6 this month</div>
        </div>
        {tiers.map((t) => (
          <KpiCard
            key={t.tier}
            label={tierMeta[t.tier]?.label || t.tier}
            value={t.count}
            sublabel={`avg score ${t.avg}`}
            icon={Sparkles}
            accent={{ gold: "emerald", silver: "blue", bronze: "amber", not_ready: "rose" }[t.tier]}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <div className="surface p-5 lg:col-span-2">
          <h3 className="font-heading font-semibold text-slate-900 mb-3">Readiness Signals</h3>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="m" tick={{ fill: "#334155", fontSize: 11 }} />
              <PolarRadiusAxis tick={{ fill: "#94a3b8", fontSize: 10 }} />
              <Radar dataKey="v" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.35} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="surface p-5">
          <h3 className="font-heading font-semibold text-slate-900 mb-3">Tier Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={tiers} dataKey="count" nameKey="tier" outerRadius={80} innerRadius={45}>
                {tiers.map((t, i) => <Cell key={i} fill={tierColors[t.tier] || "#94a3b8"} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1 text-xs">
            {tiers.map((t) => (
              <div key={t.tier} className="flex items-center gap-2 text-slate-600">
                <span className="w-2 h-2 rounded-full" style={{ background: tierColors[t.tier] }} />
                {tierMeta[t.tier]?.label}
                <span className="ml-auto font-mono-tab text-slate-400">{t.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <div className="surface p-5">
          <h3 className="font-heading font-semibold text-slate-900 mb-3">Top Ready Datasets</h3>
          <div className="space-y-2">
            {(data?.top || []).map((d) => (
              <div key={d.name} className="flex items-center justify-between border border-slate-100 rounded-lg p-2.5">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">{d.name}</div>
                  <div className="text-[11px] text-slate-500">{d.department_name}</div>
                </div>
                <div className="text-emerald-700 font-mono-tab font-semibold">{d.ai_readiness?.score}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="surface p-5">
          <h3 className="font-heading font-semibold text-slate-900 mb-3">Needs Improvement</h3>
          <div className="space-y-2">
            {(data?.low || []).slice(0, 6).map((d) => (
              <div key={d.name} className="flex items-center justify-between border border-slate-100 rounded-lg p-2.5">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">{d.name}</div>
                  <div className="text-[11px] text-slate-500">{d.department_name}</div>
                </div>
                <div className="text-rose-600 font-mono-tab font-semibold flex items-center gap-1">
                  <TrendingDown size={12} />{d.ai_readiness?.score}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
