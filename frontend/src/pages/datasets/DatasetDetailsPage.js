import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Download, Share2, Heart, Star, Eye, GitBranch, ShieldCheck, Sparkles,
  Database, FileText, ClipboardList, History, Key, Package, Bot, ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import api from "@/lib/api";
import { fmt, relTime, tierMeta, accessMeta, statusMeta } from "@/lib/meta";
import CopilotDrawer from "@/components/copilot/CopilotDrawer";
import DatasetCard from "@/components/shared/DatasetCard";

export default function DatasetDetailsPage() {
  const { id } = useParams();
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const [purpose, setPurpose] = useState("");

  const { data: d, isLoading } = useQuery({
    queryKey: ["dataset", id], queryFn: async () => (await api.get(`/datasets/${id}`)).data,
  });
  const { data: related } = useQuery({
    queryKey: ["dataset-related", id], queryFn: async () => (await api.get(`/datasets/${id}/related`)).data,
  });
  const { data: preview } = useQuery({
    queryKey: ["dataset-preview", id], queryFn: async () => (await api.get(`/datasets/${id}/preview`)).data,
  });

  if (isLoading || !d) return <div className="p-6 text-slate-500">Loading dataset…</div>;

  const t = tierMeta[d.ai_readiness?.tier || "not_ready"];
  const a = accessMeta[d.access_level || "restricted"];

  const requestAccess = async () => {
    await api.post("/access-requests", { dataset_id: d.id, purpose });
    setAccessOpen(false);
    toast.success("Access request submitted");
  };

  return (
    <div>
      <Link to="/marketplace" className="text-xs text-slate-500 hover:text-indigo-700 flex items-center gap-1 mb-3">
        <ArrowLeft size={12} /> Back to marketplace
      </Link>

      <div className="surface p-6">
        <div className="flex items-start gap-6 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${t.cls}`}><Sparkles size={9} className="inline mr-1" />{t.label}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${a.cls}`}>{a.label}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusMeta[d.status]}`}>{d.status}</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full border border-slate-200 bg-slate-50 text-slate-600 font-mono-tab">{d.format}</span>
            </div>
            <h1 className="font-heading text-3xl md:text-4xl font-semibold text-slate-900 leading-tight">{d.name}</h1>
            <p className="text-sm text-slate-500 mt-2 max-w-2xl">{d.description}</p>

            <div className="mt-4 flex items-center gap-6 text-xs text-slate-500 flex-wrap">
              <span className="flex items-center gap-1"><Star size={12} className="text-amber-500 fill-amber-500" /> {d.rating?.toFixed(1)} ({d.ratings_count})</span>
              <span className="flex items-center gap-1"><Download size={12} /> {fmt(d.downloads)}</span>
              <span className="flex items-center gap-1"><Eye size={12} /> {fmt(d.views)}</span>
              <span>Owner: <span className="text-slate-800 font-medium">{d.owner_name}</span></span>
              <span>{d.department_name}</span>
              <span>Updated {relTime(d.updated_at)}</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex gap-2 flex-wrap justify-end">
              <Button variant="outline" data-testid="ds-share-btn"><Share2 size={14} className="mr-1" /> Share</Button>
              <Button variant="outline" data-testid="ds-favorite-btn"><Heart size={14} className="mr-1" /> Favorite</Button>
              <Button variant="outline" data-testid="ds-copilot-btn" onClick={() => setCopilotOpen(true)}>
                <Bot size={14} className="mr-1" /> Ask Copilot
              </Button>
            </div>
            <div className="flex gap-2">
              {d.access_level === "open" ? (
                <Button className="bg-indigo-900 hover:bg-indigo-800 text-white" data-testid="ds-download-btn"
                        onClick={() => toast.success("Download started (mock)")}>
                  <Download size={14} className="mr-1" /> Download ({d.file_size_mb} MB)
                </Button>
              ) : (
                <Dialog open={accessOpen} onOpenChange={setAccessOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-indigo-900 hover:bg-indigo-800 text-white" data-testid="ds-request-access-btn">
                      <Key size={14} className="mr-1" /> Request Access
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle>Request access to {d.name}</DialogTitle></DialogHeader>
                    <div className="space-y-3">
                      <Input value={d.owner_name} disabled />
                      <Textarea placeholder="Describe the purpose of your access..." value={purpose} onChange={(e) => setPurpose(e.target.value)} data-testid="access-purpose" />
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setAccessOpen(false)}>Cancel</Button>
                      <Button className="bg-indigo-900 text-white" onClick={requestAccess} data-testid="access-submit-btn">Submit request</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">AI Readiness</div>
              <div className="font-heading text-3xl font-semibold text-emerald-700">{d.ai_readiness?.score}<span className="text-slate-400 text-lg">/100</span></div>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="mt-6">
        <TabsList className="bg-slate-100">
          {["overview", "metadata", "schema", "dictionary", "lineage", "quality", "ai", "versions", "access", "audit", "preview"].map((k) => (
            <TabsTrigger key={k} value={k} data-testid={`ds-tab-${k}`} className="capitalize">{k.replace("_", " ")}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="surface p-5 lg:col-span-2">
              <h3 className="font-heading font-semibold text-slate-900">About</h3>
              <p className="text-sm text-slate-600 leading-relaxed mt-2">{d.description}</p>
              <p className="text-sm text-slate-500 mt-3"><strong>Business purpose:</strong> {d.business_purpose}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {d.keywords?.map((k) => <span key={k} className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800">{k}</span>)}
              </div>
            </div>
            <div className="surface p-5 space-y-3 text-sm">
              <h3 className="font-heading font-semibold text-slate-900 mb-2">Key Facts</h3>
              {[
                ["Department", d.department_name],
                ["Domain", d.domain],
                ["Owner", d.owner_name],
                ["License", d.license],
                ["Consent", d.consent_status],
                ["Records", fmt(d.records)],
                ["Size", `${d.file_size_mb} MB`],
                ["Update", d.update_frequency],
                ["Geography", d.geography],
                ["Time period", `${d.time_period_start} to ${d.time_period_end}`],
                ["Version", d.version],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-slate-100 py-1.5 last:border-0">
                  <span className="text-slate-500">{k}</span>
                  <span className="text-slate-800 font-medium text-right">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="metadata" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              ["Basic", ["Name", "Description", "Owner", "Department"]],
              ["Business", ["Purpose", "Sector", "Domain", "Tags"]],
              ["Technical", ["Format", "Source Type", "Size", "Records"]],
              ["Governance", ["Access", "Classification", "License", "Consent"]],
              ["Privacy", ["PII Fields", "Masking", "Retention"]],
              ["Compliance", ["DPDP", "IT Act", "CERT-In", "GIGW"]],
            ].map(([title, items]) => (
              <div key={title} className="surface p-5">
                <div className="text-[10px] uppercase tracking-widest text-slate-500">{title} Metadata</div>
                <div className="mt-2 space-y-1 text-sm">
                  {items.map((i) => (
                    <div key={i} className="flex justify-between text-slate-600 border-b border-slate-100 py-1 last:border-0">
                      <span>{i}</span>
                      <span className="text-slate-800">Configured</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="schema" className="mt-4">
          <div className="surface p-0 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Field</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Nullable</TableHead>
                  <TableHead>PII</TableHead>
                  <TableHead>Example</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(d.schema_fields || []).map((f) => (
                  <TableRow key={f.name}>
                    <TableCell className="font-mono-tab text-xs">{f.name}</TableCell>
                    <TableCell><span className="text-xs px-1.5 py-0.5 rounded bg-slate-100 font-mono-tab">{f.dtype}</span></TableCell>
                    <TableCell>{f.nullable ? "Yes" : "No"}</TableCell>
                    <TableCell>{f.pii ? <span className="text-rose-600 text-xs font-medium">PII</span> : "—"}</TableCell>
                    <TableCell className="text-xs text-slate-500">{f.example}</TableCell>
                    <TableCell className="text-xs text-slate-500">{f.description}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="dictionary" className="mt-4">
          <div className="surface p-5">
            <h3 className="font-heading font-semibold text-slate-900 mb-3">Data Dictionary</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(d.schema_fields || []).map((f) => (
                <div key={f.name} className="border border-slate-100 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-mono-tab text-xs font-semibold text-slate-900">{f.name}</div>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 font-mono-tab">{f.dtype}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">{f.description || "—"}</div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="lineage" className="mt-4">
          <div className="surface p-6">
            <h3 className="font-heading font-semibold text-slate-900 mb-4">Data Lineage</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Sources</div>
                {(d.lineage?.sources || []).map((s) => (
                  <div key={s} className="border border-indigo-100 bg-indigo-50/60 rounded-lg p-3 text-sm text-indigo-900 mb-2">
                    <GitBranch size={12} className="inline mr-1" /> {s}
                  </div>
                ))}
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Transformations</div>
                {(d.lineage?.transformations || []).map((s) => (
                  <div key={s} className="border border-amber-100 bg-amber-50/60 rounded-lg p-3 text-sm text-amber-900 mb-2">{s}</div>
                ))}
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Downstream</div>
                {(d.lineage?.downstream || []).map((s) => (
                  <div key={s} className="border border-emerald-100 bg-emerald-50/60 rounded-lg p-3 text-sm text-emerald-900 mb-2">{s}</div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="quality" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="surface p-5">
              <h3 className="font-heading font-semibold text-slate-900">Quality Scorecard</h3>
              <div className="mt-3 space-y-3">
                {[
                  ["Completeness", d.quality?.completeness],
                  ["Consistency", d.quality?.consistency],
                  ["Accuracy", d.quality?.accuracy],
                  ["Validity", d.quality?.validity],
                  ["Uniqueness", d.quality?.uniqueness],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div className="flex justify-between text-xs mb-1"><span>{k}</span><span className="font-mono-tab">{v}%</span></div>
                    <Progress value={v} className="h-1.5" />
                  </div>
                ))}
              </div>
            </div>
            <div className="surface p-5">
              <h3 className="font-heading font-semibold text-slate-900">Issues Detected</h3>
              <div className="mt-3 space-y-2 text-sm">
                <IssueRow label="Missing Values" v={d.quality?.missing_values} color="text-rose-600" />
                <IssueRow label="Duplicate Records" v={d.quality?.duplicate_records} color="text-amber-600" />
                <IssueRow label="Invalid Data Types" v={d.quality?.invalid_types} color="text-amber-600" />
                <IssueRow label="Outliers" v={d.quality?.outliers} color="text-slate-600" />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ai" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="surface p-6 text-center">
              <div className="text-xs uppercase tracking-widest text-slate-500">AI Readiness Score</div>
              <div className="font-heading text-6xl font-semibold text-emerald-700 mt-2">{d.ai_readiness?.score}</div>
              <div className={`inline-block mt-2 text-xs px-2.5 py-1 rounded-full border ${t.cls}`}>{t.label}</div>
            </div>
            <div className="md:col-span-2 surface p-5">
              <h3 className="font-heading font-semibold text-slate-900 mb-3">Signal Breakdown</h3>
              {[
                ["Metadata Completeness", d.ai_readiness?.metadata_completeness],
                ["Documentation", d.ai_readiness?.documentation],
                ["Schema", d.ai_readiness?.schema_score],
                ["Labels", d.ai_readiness?.labels],
                ["Freshness", d.ai_readiness?.freshness],
                ["Bias", d.ai_readiness?.bias],
              ].map(([k, v]) => (
                <div key={k} className="mb-3">
                  <div className="flex justify-between text-xs mb-1"><span>{k}</span><span className="font-mono-tab">{v}</span></div>
                  <Progress value={v} className="h-1.5" />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="versions" className="mt-4">
          <div className="surface p-5">
            <h3 className="font-heading font-semibold text-slate-900 mb-3">Version History</h3>
            {[
              { v: "1.0.0", d: "Initial release", when: relTime(d.created_at) },
              { v: "1.1.0", d: "Metadata enrichment", when: "10d ago" },
              { v: "1.2.0", d: "New records added, schema updated", when: "3d ago" },
            ].map((x) => (
              <div key={x.v} className="flex items-center gap-3 border-b border-slate-100 py-3 last:border-0">
                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-900 grid place-items-center text-xs font-mono-tab">v{x.v.split(".")[1]}</div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-slate-900">Version {x.v}</div>
                  <div className="text-xs text-slate-500">{x.d} • {x.when}</div>
                </div>
                <Button variant="outline" size="sm">View</Button>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="access" className="mt-4">
          <div className="surface p-5">
            <h3 className="font-heading font-semibold text-slate-900 mb-3">Access & Consent</h3>
            <div className="text-sm text-slate-600 space-y-2">
              <div>Access Level: <strong>{accessMeta[d.access_level]?.label}</strong></div>
              <div>Classification: <strong>{d.classification}</strong></div>
              <div>License: <strong>{d.license}</strong></div>
              <div>Consent Status: <strong>{d.consent_status}</strong></div>
              <div>PII Fields: <strong>{(d.pii_detected || []).join(", ") || "None"}</strong></div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="mt-4">
          <div className="surface p-5 text-sm text-slate-500">
            Immutable audit trail for {d.name}. View full log in Governance → Audit Logs.
          </div>
        </TabsContent>

        <TabsContent value="preview" className="mt-4">
          <div className="surface p-0 overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-heading font-semibold text-slate-900">Sample records</h3>
              <span className="text-[10px] uppercase tracking-widest text-slate-500">{preview?.rows?.length || 0} of {fmt(d.records)} rows</span>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>{(preview?.columns || []).map((c) => <TableHead key={c} className="font-mono-tab text-xs">{c}</TableHead>)}</TableRow>
                </TableHeader>
                <TableBody>
                  {(preview?.rows || []).map((r, i) => (
                    <TableRow key={i}>
                      {(preview?.columns || []).map((c) => <TableCell key={c} className="font-mono-tab text-xs">{String(r[c] ?? "—")}</TableCell>)}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {related?.length > 0 && (
        <div className="mt-8">
          <h3 className="font-heading text-xl font-semibold text-slate-900 mb-3">Related Datasets</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((r) => <DatasetCard key={r.id} dataset={r} size="sm" />)}
          </div>
        </div>
      )}

      <CopilotDrawer
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        initialContext={`Dataset: ${d.name}\nDepartment: ${d.department_name}\nDomain: ${d.domain}\nDescription: ${d.description}`}
      />
    </div>
  );
}

function IssueRow({ label, v, color }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-2 last:border-0">
      <span className="text-slate-600">{label}</span>
      <span className={`font-mono-tab font-semibold ${color}`}>{v}</span>
    </div>
  );
}
