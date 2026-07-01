import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Database, Rocket, Clock, Users, Building2, Download, Zap, HardDrive,
  ShieldCheck, Sparkles, Activity, TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell, BarChart, Bar, CartesianGrid, Legend,
} from "recharts";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import KpiCard from "@/components/shared/KpiCard";
import { fmt, relTime, statusMeta } from "@/lib/meta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const COLORS = ["#312e81", "#4f46e5", "#0ea5e9", "#0891b2", "#059669", "#d97706", "#dc2626", "#7c3aed", "#9333ea", "#0891b2"];

export default function ExecutiveDashboard() {
  const { data: stats } = useQuery({
    queryKey: ["stats-exec"],
    queryFn: async () => (await api.get("/stats/executive")).data,
  });
  const { data: audit } = useQuery({
    queryKey: ["audit-recent"],
    queryFn: async () => (await api.get("/audit-logs?limit=6")).data,
  });
  const { data: inbox } = useQuery({
    queryKey: ["approvals-inbox"],
    queryFn: async () => (await api.get("/approvals/inbox")).data,
  });
  const { data: datasets } = useQuery({
    queryKey: ["datasets-trending"],
    queryFn: async () => (await api.get("/datasets?limit=5&sort=downloads")).data,
  });

  const k = stats?.kpis || {};

  return (
    <div>
      <PageHeader
        breadcrumbs={["Home", "Executive Dashboard"]}
        title="State-wide Data Intelligence"
        subtitle="A real-time view of Gujarat's dataset ecosystem — publishing, governance, quality and AI-readiness."
        actions={
          <>
            <Button asChild variant="outline" data-testid="dash-quick-search">
              <Link to="/search">Advanced Search</Link>
            </Button>
            <Button asChild className="bg-indigo-900 hover:bg-indigo-800 text-white" data-testid="dash-onboard-btn">
              <Link to="/onboarding">+ Onboard Dataset</Link>
            </Button>
          </>
        }
      />

      {/* KPIs row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <KpiCard testId="kpi-total" label="Total Datasets" value={fmt(k.total_datasets)} delta={12} icon={Database} accent="indigo" gradient />
        <KpiCard testId="kpi-published" label="Published" value={fmt(k.published)} delta={8} icon={Rocket} accent="emerald" />
        <KpiCard testId="kpi-pending" label="Pending" value={fmt(k.pending)} delta={-4} icon={Clock} accent="amber" />
        <KpiCard testId="kpi-departments" label="Departments" value={fmt(k.departments)} icon={Building2} accent="blue" />
        <KpiCard testId="kpi-users" label="Users" value={fmt(k.users)} delta={22} icon={Users} accent="indigo" />
        <KpiCard testId="kpi-downloads" label="Downloads" value={fmt(k.downloads)} delta={18} icon={Download} accent="emerald" />
        <KpiCard testId="kpi-api" label="API Calls" value={fmt(k.api_calls)} delta={14} icon={Zap} accent="blue" />
        <KpiCard testId="kpi-storage" label="Storage" value={`${k.storage_gb ?? 0} GB`} icon={HardDrive} accent="indigo" />
        <KpiCard testId="kpi-compliance" label="Compliance" value={`${k.compliance_pct ?? 0}%`} delta={2} icon={ShieldCheck} accent="emerald" />
        <KpiCard testId="kpi-quality" label="Quality" value={`${k.quality_pct ?? 0}%`} delta={5} icon={Activity} accent="blue" />
        <KpiCard testId="kpi-ai" label="AI Readiness" value={`${k.ai_readiness_pct ?? 0}%`} delta={9} icon={Sparkles} accent="indigo" />
        <KpiCard testId="kpi-sla" label="Approval SLA" value={`${k.sla_pct ?? 0}%`} delta={1} icon={TrendingUp} accent="emerald" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <div className="surface p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-heading font-semibold text-slate-900">Monthly Activity Trend</h3>
              <p className="text-xs text-slate-500">Dataset publishing and downloads over the year</p>
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-3">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-indigo-900" /> Datasets</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> Downloads</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={stats?.monthly_trend || []}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#312e81" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#312e81" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 8 }} />
              <Area dataKey="datasets" stroke="#312e81" strokeWidth={2} fillOpacity={1} fill="url(#g1)" />
              <Area dataKey="downloads" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#g2)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="surface p-5">
          <h3 className="font-heading font-semibold text-slate-900">Datasets by Domain</h3>
          <p className="text-xs text-slate-500 mb-3">Distribution across state departments</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stats?.by_domain || []} dataKey="count" nameKey="domain" innerRadius={45} outerRadius={80} paddingAngle={2}>
                {(stats?.by_domain || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-2 grid grid-cols-2 gap-1 text-[11px]">
            {(stats?.by_domain || []).slice(0, 6).map((d, i) => (
              <div key={d.domain} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-slate-600">{d.domain}</span>
                <span className="ml-auto text-slate-400 font-mono-tab">{d.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <div className="surface p-5">
          <h3 className="font-heading font-semibold text-slate-900">Department Ranking</h3>
          <p className="text-xs text-slate-500 mb-3">By dataset count</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart layout="vertical" data={(stats?.by_department || []).slice(0, 6)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fill: "#64748b", fontSize: 11 }} />
              <YAxis dataKey="department" type="category" tick={{ fill: "#334155", fontSize: 10 }} width={110} />
              <Tooltip contentStyle={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="datasets" fill="#4f46e5" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="surface p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-semibold text-slate-900">Approval Queue</h3>
            <Link to="/approvals" className="text-xs text-indigo-700 hover:underline" data-testid="dash-view-approvals">View all</Link>
          </div>
          <div className="space-y-2">
            {(inbox || []).slice(0, 5).map((a) => (
              <Link
                to={`/approvals/${a.id}`}
                key={a.id}
                className="flex items-center justify-between p-2.5 border border-slate-100 rounded-lg hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">{a.dataset_name}</div>
                  <div className="text-[10px] text-slate-500">{a.department_name} • {relTime(a.submitted_at)}</div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusMeta[a.status]}`}>
                  {a.status}
                </span>
              </Link>
            ))}
            {(!inbox || inbox.length === 0) && (
              <div className="text-xs text-slate-400 text-center py-6">No pending approvals.</div>
            )}
          </div>
        </div>

        <div className="surface p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-semibold text-slate-900">Recent Activity</h3>
            <Link to="/governance/audit" className="text-xs text-indigo-700 hover:underline">View log</Link>
          </div>
          <div className="space-y-2.5">
            {(audit || []).slice(0, 6).map((a) => (
              <div key={a.id} className="flex items-start gap-2.5 text-xs">
                <div className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-900 grid place-items-center text-[10px] font-medium mt-0.5">
                  {a.user_name?.[0] || "S"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-slate-800">
                    <span className="font-medium">{a.user_name}</span>{" "}
                    <span className="text-slate-500">{a.action?.toLowerCase()}</span>{" "}
                    <span className="font-medium truncate">{a.resource_name}</span>
                  </div>
                  <div className="text-slate-400 text-[10px]">{relTime(a.timestamp)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trending datasets */}
      <div className="surface p-5 mt-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-heading font-semibold text-slate-900">Trending Datasets</h3>
            <p className="text-xs text-slate-500">Most downloaded across the state this week</p>
          </div>
          <Link to="/marketplace" className="text-xs text-indigo-700 hover:underline">Open marketplace</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {(datasets?.items || []).slice(0, 5).map((d) => (
            <Link key={d.id} to={`/datasets/${d.id}`} className="p-3 border border-slate-100 rounded-lg hover:border-indigo-300 transition">
              <div className="text-[10px] uppercase tracking-widest text-slate-400">{d.domain}</div>
              <div className="font-medium text-sm text-slate-900 mt-1 line-clamp-1">{d.name}</div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2">
                <span>{fmt(d.downloads)} dl</span>
                <span className="font-mono-tab text-emerald-700">AI {d.ai_readiness?.score}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
