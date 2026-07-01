import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, Download, Zap, Users } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell,
} from "recharts";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import KpiCard from "@/components/shared/KpiCard";
import { fmt } from "@/lib/meta";

const COLORS = ["#312e81", "#4f46e5", "#0ea5e9", "#059669"];

export default function UsageAnalytics() {
  const { data: stats } = useQuery({ queryKey: ["stats-exec"], queryFn: async () => (await api.get("/stats/executive")).data });
  const k = stats?.kpis || {};

  const accessDist = [
    { name: "Download", value: 65 },
    { name: "API", value: 25 },
    { name: "Secure", value: 10 },
  ];

  return (
    <div>
      <PageHeader
        breadcrumbs={["Analytics", "Usage Analytics"]}
        title="Usage Analytics"
        subtitle="Consumption patterns across downloads, API calls and secure access channels."
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Views" value={fmt(120000)} icon={Eye} accent="indigo" delta={8} />
        <KpiCard label="Downloads" value={fmt(k.downloads)} icon={Download} accent="emerald" delta={14} />
        <KpiCard label="API Calls" value={fmt(k.api_calls)} icon={Zap} accent="blue" delta={22} />
        <KpiCard label="Active Users" value={fmt(512)} icon={Users} accent="amber" delta={6} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <div className="surface p-5 lg:col-span-2">
          <h3 className="font-heading font-semibold text-slate-900 mb-3">Departmental Downloads</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={(stats?.by_department || []).slice(0, 8)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="department" tick={{ fill: "#64748b", fontSize: 10 }} interval={0} angle={-15} textAnchor="end" height={80} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="downloads" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="surface p-5">
          <h3 className="font-heading font-semibold text-slate-900 mb-3">Access Channels</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={accessDist} dataKey="value" nameKey="name" outerRadius={80} innerRadius={45}>
                {accessDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 space-y-1 text-[12px]">
            {accessDist.map((a, i) => (
              <div key={a.name} className="flex items-center gap-2 text-slate-600">
                <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i] }} />
                {a.name}
                <span className="ml-auto font-mono-tab text-slate-400">{a.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
