import React, { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Star, Download, LayoutGrid, List, Map as MapIcon, Table as TableIcon, GitCompare, Heart } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import DatasetCard from "@/components/shared/DatasetCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fmt, tierMeta, statusMeta, accessMeta } from "@/lib/meta";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function SearchResultsPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const [view, setView] = useState("grid");
  const [search, setSearch] = useState(q);

  const query = Object.fromEntries(params.entries());
  const { data } = useQuery({
    queryKey: ["search-results", query],
    queryFn: async () => (await api.get("/datasets", { params: { ...query, limit: 40 } })).data,
  });

  const runSearch = () => {
    const np = new URLSearchParams(params);
    if (search) np.set("q", search); else np.delete("q");
    setParams(np);
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={["Discover", "Search Results"]}
        title={`Found ${fmt(data?.total || 0)} results${q ? ` for "${q}"` : ""}`}
        actions={
          <>
            <div className="flex items-center bg-slate-100 rounded-lg p-1">
              {[
                { v: "grid", i: LayoutGrid },
                { v: "list", i: List },
                { v: "table", i: TableIcon },
                { v: "map", i: MapIcon },
              ].map((x) => (
                <Button
                  key={x.v}
                  size="sm"
                  variant={view === x.v ? "default" : "ghost"}
                  onClick={() => setView(x.v)}
                  data-testid={`view-${x.v}`}
                  className={view === x.v ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}
                >
                  <x.i size={14} />
                </Button>
              ))}
            </div>
            <Button asChild variant="outline" data-testid="results-compare-btn">
              <Link to="/datasets/compare"><GitCompare size={14} className="mr-1" /> Compare</Link>
            </Button>
          </>
        }
      />

      <div className="surface p-3 mb-4 flex gap-2">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && runSearch()}
          placeholder="Refine your search..."
          data-testid="results-search-input"
          className="flex-1"
        />
        <Button className="bg-indigo-900 text-white" onClick={runSearch}>Search</Button>
      </div>

      {view === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {(data?.items || []).map((d) => <DatasetCard key={d.id} dataset={d} />)}
        </div>
      )}

      {view === "list" && (
        <div className="space-y-2">
          {(data?.items || []).map((d) => {
            const t = tierMeta[d.ai_readiness?.tier || "not_ready"];
            const a = accessMeta[d.access_level || "restricted"];
            return (
              <Link key={d.id} to={`/datasets/${d.id}`} className="surface surface-hover p-4 flex items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-slate-900">{d.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${t.cls}`}>{t.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${a.cls}`}>{a.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full border ${statusMeta[d.status]}`}>{d.status}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 line-clamp-1">{d.description}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{d.department_name} • {d.domain} • {d.format} • {fmt(d.records)} records</div>
                </div>
                <div className="hidden md:flex flex-col items-end text-xs text-slate-500">
                  <div className="flex items-center gap-1 text-amber-500"><Star size={11} className="fill-amber-500" /> {d.rating?.toFixed(1)}</div>
                  <div className="flex items-center gap-1"><Download size={11} /> {fmt(d.downloads)}</div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {view === "table" && (
        <div className="surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Domain</TableHead>
                <TableHead>Format</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>Access</TableHead>
                <TableHead>AI</TableHead>
                <TableHead>Downloads</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data?.items || []).map((d) => (
                <TableRow key={d.id} className="hover:bg-slate-50">
                  <TableCell className="font-medium">
                    <Link to={`/datasets/${d.id}`} className="text-indigo-700 hover:underline">{d.name}</Link>
                  </TableCell>
                  <TableCell>{d.department_name}</TableCell>
                  <TableCell>{d.domain}</TableCell>
                  <TableCell className="font-mono-tab text-xs">{d.format}</TableCell>
                  <TableCell>{fmt(d.records)}</TableCell>
                  <TableCell>{accessMeta[d.access_level]?.label}</TableCell>
                  <TableCell><span className="font-mono-tab text-emerald-700">{d.ai_readiness?.score}</span></TableCell>
                  <TableCell>{fmt(d.downloads)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {view === "map" && (
        <div className="surface p-8 min-h-[420px] grid place-items-center bg-gradient-to-br from-indigo-50 to-blue-50 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-40" />
          <div className="relative text-center">
            <MapIcon size={40} className="mx-auto text-indigo-900 mb-3" />
            <div className="font-heading font-semibold text-slate-900">Geographical Coverage</div>
            <div className="text-xs text-slate-600 mt-1">Datasets mapped to Gujarat's 33 districts</div>
            <div className="mt-4 grid grid-cols-4 md:grid-cols-6 gap-2 text-[10px]">
              {["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Junagadh", "Gandhinagar", "Kutch", "Jamnagar", "Anand", "Mehsana", "Valsad"].map((c) => (
                <div key={c} className="border border-indigo-200 bg-white/70 rounded-lg p-2">
                  <div className="font-medium text-slate-900">{c}</div>
                  <div className="text-slate-500">{Math.floor(Math.random() * 60) + 10} datasets</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
