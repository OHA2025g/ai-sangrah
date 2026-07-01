import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/components/shared/PageHeader";
import api from "@/lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fmt, tierMeta, accessMeta } from "@/lib/meta";

export default function DatasetComparisonPage() {
  const { data } = useQuery({ queryKey: ["datasets-all"], queryFn: async () => (await api.get("/datasets?limit=50")).data });
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const list = data?.items || [];

  React.useEffect(() => {
    if (list.length >= 2 && !a && !b) {
      setA(list[0].id);
      setB(list[1].id);
    }
  }, [list, a, b]);

  const dsA = list.find((x) => x.id === a);
  const dsB = list.find((x) => x.id === b);

  const rows = [
    ["Department", (x) => x?.department_name],
    ["Owner", (x) => x?.owner_name],
    ["Domain", (x) => x?.domain],
    ["Format", (x) => x?.format],
    ["Access", (x) => accessMeta[x?.access_level]?.label],
    ["License", (x) => x?.license],
    ["Records", (x) => fmt(x?.records)],
    ["Update frequency", (x) => x?.update_frequency],
    ["Time period", (x) => `${x?.time_period_start} → ${x?.time_period_end}`],
    ["AI Score", (x) => x?.ai_readiness?.score],
    ["Quality Score", (x) => x?.quality?.overall],
    ["Downloads", (x) => fmt(x?.downloads)],
    ["Views", (x) => fmt(x?.views)],
  ];

  return (
    <div>
      <PageHeader
        breadcrumbs={["Discover", "Compare Datasets"]}
        title="Compare Datasets"
        subtitle="Compare two datasets side-by-side across quality, coverage, fields and readiness."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <Select value={a} onValueChange={setA}>
          <SelectTrigger data-testid="cmp-a"><SelectValue placeholder="Dataset 1" /></SelectTrigger>
          <SelectContent>{list.map((x) => <SelectItem key={x.id} value={x.id}>{x.name}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={b} onValueChange={setB}>
          <SelectTrigger data-testid="cmp-b"><SelectValue placeholder="Dataset 2" /></SelectTrigger>
          <SelectContent>{list.map((x) => <SelectItem key={x.id} value={x.id}>{x.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="surface overflow-hidden">
        <div className="grid grid-cols-3 border-b border-slate-100 bg-slate-50/60">
          <div className="p-3 text-[10px] uppercase tracking-widest text-slate-500">Field</div>
          <div className="p-3 font-heading font-semibold text-slate-900">{dsA?.name || "—"}</div>
          <div className="p-3 font-heading font-semibold text-slate-900">{dsB?.name || "—"}</div>
        </div>
        {rows.map(([label, get]) => {
          const va = get(dsA);
          const vb = get(dsB);
          const highlight = va != null && vb != null && String(va) !== String(vb);
          return (
            <div key={label} className={`grid grid-cols-3 border-b border-slate-100 last:border-0 ${highlight ? "bg-indigo-50/30" : ""}`}>
              <div className="p-3 text-xs text-slate-500">{label}</div>
              <div className="p-3 text-sm text-slate-800">{String(va ?? "—")}</div>
              <div className="p-3 text-sm text-slate-800">{String(vb ?? "—")}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
