import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { GitBranch, Database, Cog, Rocket, ArrowRight } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const stages = [
  { key: "sources", label: "Source Systems", icon: Database, color: "indigo" },
  { key: "transformations", label: "Ingest → Validate → Transform", icon: Cog, color: "amber" },
  { key: "downstream", label: "Published Dataset & Consumption", icon: Rocket, color: "emerald" },
];

export default function DataLineagePage() {
  const { data: list } = useQuery({ queryKey: ["ds-list"], queryFn: async () => (await api.get("/datasets?limit=30")).data });
  const items = list?.items || [];
  const [id, setId] = useState("");
  React.useEffect(() => { if (items.length && !id) setId(items[0].id); }, [items, id]);
  const ds = items.find((d) => d.id === id);
  const lineage = ds?.lineage || { sources: [], transformations: [], downstream: [] };

  return (
    <div>
      <PageHeader
        breadcrumbs={["Govern", "Data Lineage"]}
        title="Data Lineage"
        subtitle="Follow the journey of a dataset from source system to consumption."
        actions={
          <Select value={id} onValueChange={setId}>
            <SelectTrigger className="w-72" data-testid="lineage-select"><SelectValue placeholder="Select dataset" /></SelectTrigger>
            <SelectContent>{items.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
        }
      />
      <div className="surface p-8 overflow-x-auto">
        <div className="flex items-stretch gap-4 min-w-[900px]">
          {stages.map((s, si) => (
            <React.Fragment key={s.key}>
              <div className={`flex-1 border rounded-xl p-4 bg-gradient-to-br from-${s.color}-50 to-white border-${s.color}-100`}>
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg bg-${s.color}-100 text-${s.color}-800 grid place-items-center`}>
                    <s.icon size={16} />
                  </div>
                  <div className="font-heading font-semibold text-slate-900 text-sm">{s.label}</div>
                </div>
                <div className="mt-3 space-y-2">
                  {(lineage[s.key] || []).map((v) => (
                    <div key={v} className="border border-slate-200 bg-white rounded-lg p-2.5 text-sm text-slate-800 shadow-sm">
                      <GitBranch size={11} className="inline text-slate-400 mr-1" />
                      {v}
                    </div>
                  ))}
                  {(lineage[s.key] || []).length === 0 && <div className="text-xs text-slate-400">No entries</div>}
                </div>
              </div>
              {si < stages.length - 1 && (
                <div className="hidden md:flex items-center text-slate-300">
                  <ArrowRight size={22} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="surface p-5 mt-4">
        <h3 className="font-heading font-semibold text-slate-900 mb-3">Impact Analysis</h3>
        <p className="text-sm text-slate-500">
          {ds?.name} feeds {lineage.downstream?.length || 0} downstream systems and derives from {lineage.sources?.length || 0} source pipelines.
          Modifying this dataset may impact analytics workflows in Access & Consumption.
        </p>
      </div>
    </div>
  );
}
