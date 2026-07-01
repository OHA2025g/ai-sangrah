import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LayoutGrid, Package, Rocket, CheckCircle2, Download } from "lucide-react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import KpiCard from "@/components/shared/KpiCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fmt, statusMeta } from "@/lib/meta";
import DatasetCard from "@/components/shared/DatasetCard";

export default function DepartmentDashboard() {
  const { data: depts } = useQuery({ queryKey: ["depts"], queryFn: async () => (await api.get("/departments")).data });
  const [deptId, setDeptId] = useState("");
  const activeId = deptId || depts?.[0]?.id;
  const { data: stats } = useQuery({
    queryKey: ["dept-stats", activeId], enabled: !!activeId,
    queryFn: async () => (await api.get(`/stats/department/${activeId}`)).data,
  });

  const activeDept = depts?.find((d) => d.id === activeId);
  const k = stats?.kpis || {};

  const trendData = [
    { m: "Jan", d: 8 }, { m: "Feb", d: 12 }, { m: "Mar", d: 18 },
    { m: "Apr", d: 22 }, { m: "May", d: 28 }, { m: "Jun", d: 34 },
    { m: "Jul", d: 40 }, { m: "Aug", d: 45 }, { m: "Sep", d: 50 },
  ];

  return (
    <div>
      <PageHeader
        breadcrumbs={["Analytics", "Department Dashboard"]}
        title="Department Dashboard"
        subtitle="A tailored view of a department's dataset contribution, quality and consumption."
        actions={
          <Select value={activeId} onValueChange={setDeptId}>
            <SelectTrigger className="w-64" data-testid="dept-select">
              <SelectValue placeholder="Select department" />
            </SelectTrigger>
            <SelectContent>
              {(depts || []).map((d) => (
                <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className="surface p-5 mb-4">
        <div className="text-[10px] uppercase tracking-widest text-slate-500">Currently viewing</div>
        <div className="font-heading text-xl font-semibold text-slate-900 mt-1">{activeDept?.name || "—"}</div>
        <div className="text-sm text-slate-500 mt-1">{activeDept?.description}</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Datasets" value={fmt(k.total)} icon={Package} accent="indigo" />
        <KpiCard label="Published" value={fmt(k.published)} icon={Rocket} accent="emerald" />
        <KpiCard label="Under Review" value={fmt(k.under_review)} icon={CheckCircle2} accent="amber" />
        <KpiCard label="Downloads" value={fmt(k.downloads)} icon={Download} accent="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <div className="surface p-5 lg:col-span-2">
          <h3 className="font-heading font-semibold text-slate-900 mb-3">Dataset Growth</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="m" tick={{ fill: "#64748b", fontSize: 11 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="d" stroke="#4f46e5" strokeWidth={2.5} dot={{ fill: "#4f46e5", r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="surface p-5">
          <h3 className="font-heading font-semibold text-slate-900 mb-3">Top Datasets</h3>
          <div className="space-y-2.5">
            {(stats?.top_datasets || []).slice(0, 5).map((d) => (
              <div key={d.id} className="border border-slate-100 rounded-lg p-2">
                <div className="text-sm font-medium text-slate-900">{d.name}</div>
                <div className="flex justify-between text-[11px] text-slate-500 mt-0.5">
                  <span>{fmt(d.downloads)} downloads</span>
                  <span className={`px-1.5 py-0.5 rounded ${statusMeta[d.status]}`}>{d.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <h3 className="font-heading font-semibold text-slate-900 mt-6 mb-3">Featured</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(stats?.top_datasets || []).slice(0, 4).map((d) => (
          <DatasetCard key={d.id} dataset={d} />
        ))}
      </div>
    </div>
  );
}
