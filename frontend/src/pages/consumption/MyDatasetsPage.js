import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { statusMeta, relTime, fmt } from "@/lib/meta";
import { Button } from "@/components/ui/button";
import EmptyState from "@/components/shared/EmptyState";

export default function MyDatasetsPage() {
  const [tab, setTab] = useState("uploaded");
  const { data } = useQuery({ queryKey: ["datasets-all"], queryFn: async () => (await api.get("/datasets?limit=200")).data });
  const items = data?.items || [];

  const filtered = tab === "uploaded" ? items.filter((d) => d.status === "published" || d.status === "submitted")
                : tab === "owned" ? items.filter((d) => d.owner_name === "Rajesh Shah")
                : items.filter((d) => d.status === "draft");

  return (
    <div>
      <PageHeader
        breadcrumbs={["Consume", "My Datasets"]}
        title="My Datasets"
        subtitle="Everything you've contributed or currently own."
        actions={<Button asChild className="bg-indigo-900 text-white"><Link to="/onboarding">+ New Dataset</Link></Button>}
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-slate-100">
          <TabsTrigger value="uploaded">Uploaded ({items.filter((d) => d.status === "published" || d.status === "submitted").length})</TabsTrigger>
          <TabsTrigger value="owned">Owned ({items.filter((d) => d.owner_name === "Rajesh Shah").length})</TabsTrigger>
          <TabsTrigger value="drafts">Drafts ({items.filter((d) => d.status === "draft").length})</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          {filtered.length === 0 ? (
            <EmptyState title="Nothing here yet" description="Onboard a new dataset to see it in your list." icon={Package} />
          ) : (
            <div className="surface overflow-hidden divide-y divide-slate-100">
              {filtered.map((d) => (
                <Link key={d.id} to={`/datasets/${d.id}`} className="flex items-center p-4 hover:bg-slate-50 gap-4">
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-900 grid place-items-center">
                    <Package size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-900">{d.name}</div>
                    <div className="text-[11px] text-slate-500">{d.department_name} • {fmt(d.records)} records • {relTime(d.updated_at)}</div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusMeta[d.status]}`}>{d.status}</span>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
