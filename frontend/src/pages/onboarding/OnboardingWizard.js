import React, { useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import {
  Check, ClipboardList, Upload, FileCode, BookOpen, ShieldAlert,
  ClipboardCheck, Sparkles, Send, Database, Cloud, Terminal, ChevronLeft, ChevronRight,
  UploadCloud, X,
} from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import api from "@/lib/api";

const STEPS = [
  { key: "basic", label: "Basic Info", icon: ClipboardList },
  { key: "upload", label: "Upload", icon: Upload },
  { key: "metadata", label: "Metadata", icon: FileCode },
  { key: "dictionary", label: "Data Dictionary", icon: BookOpen },
  { key: "classification", label: "Classification", icon: ShieldAlert },
  { key: "quality", label: "Quality", icon: ClipboardCheck },
  { key: "ai", label: "AI Readiness", icon: Sparkles },
  { key: "review", label: "Review & Submit", icon: Send },
];

export default function OnboardingWizard() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: "", description: "", business_purpose: "", department_id: "",
    domain: "", keywords: "", format: "CSV", source_type: "upload",
    access_level: "restricted", classification: "internal",
  });
  const [fileName, setFileName] = useState("");
  const [fields, setFields] = useState([
    { name: "district", dtype: "string", description: "Gujarat district", pii: false },
    { name: "year", dtype: "integer", description: "Reporting year", pii: false },
    { name: "value", dtype: "float", description: "Metric value", pii: false },
  ]);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [creating, setCreating] = useState(false);

  const { data: depts } = useQuery({ queryKey: ["depts"], queryFn: async () => (await api.get("/departments")).data });

  const upd = (k, v) => setForm({ ...form, [k]: v });
  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const genMetadata = async () => {
    try {
      const { data } = await api.post("/copilot/generate-metadata", { name: form.name, description: form.description });
      setAiSuggestion(data.suggestion);
      toast.success("AI suggestions generated");
    } catch {
      toast.error("AI unavailable");
    }
  };

  const submit = async () => {
    setCreating(true);
    try {
      const { data } = await api.post("/datasets", {
        name: form.name, description: form.description, business_purpose: form.business_purpose,
        department_id: form.department_id, domain: form.domain,
        keywords: form.keywords.split(",").map((s) => s.trim()).filter(Boolean),
        format: form.format, source_type: form.source_type,
        access_level: form.access_level, classification: form.classification,
      });
      await api.post(`/datasets/${data.id}/submit`);
      toast.success("Dataset submitted for approval");
      nav(`/datasets/${data.id}`);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed to submit");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={["Contribute", "Onboard Dataset"]}
        title="Dataset Onboarding Wizard"
        subtitle="Publish a dataset to Gujarat's repository in 8 guided steps."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        {/* Stepper */}
        <div className="surface p-4">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-3">Progress</div>
          <Progress value={((step + 1) / STEPS.length) * 100} className="h-1 mb-4" />
          <div className="space-y-1">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const active = i === step;
              const done = i < step;
              return (
                <button
                  key={s.key}
                  onClick={() => setStep(i)}
                  data-testid={`wiz-step-${s.key}`}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-left text-sm ${
                    active ? "bg-indigo-50 text-indigo-900 font-medium"
                          : done ? "text-emerald-700"
                                 : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full grid place-items-center text-[10px] font-mono-tab ${
                    active ? "bg-indigo-900 text-white" : done ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-500"
                  }`}>
                    {done ? <Check size={11} /> : i + 1}
                  </span>
                  <Icon size={14} />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <motion.div key={step} initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} className="surface p-6 min-h-[420px]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Step {step + 1} of {STEPS.length}</div>
              <h2 className="font-heading text-xl font-semibold text-slate-900">{STEPS[step].label}</h2>
            </div>
          </div>

          {step === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label>Dataset Name *</Label>
                <Input data-testid="wiz-name" value={form.name} onChange={(e) => upd("name", e.target.value)} placeholder="Agriculture Production Dataset" className="mt-1" />
              </div>
              <div>
                <Label>Department *</Label>
                <Select value={form.department_id} onValueChange={(v) => upd("department_id", v)}>
                  <SelectTrigger data-testid="wiz-dept" className="mt-1"><SelectValue placeholder="Select Department" /></SelectTrigger>
                  <SelectContent>{(depts || []).map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Domain</Label>
                <Select value={form.domain} onValueChange={(v) => upd("domain", v)}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {["Agriculture", "Health", "Revenue", "Education", "Transport", "Urban", "Energy", "Water Resources", "Industries", "Tribal"].map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2">
                <Label>Business Purpose *</Label>
                <Textarea data-testid="wiz-purpose" value={form.business_purpose} onChange={(e) => upd("business_purpose", e.target.value)}
                          placeholder="Why is this dataset important? Who benefits?" className="mt-1" rows={3} />
              </div>
              <div className="md:col-span-2">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={(e) => upd("description", e.target.value)}
                          placeholder="Describe the dataset in 2-3 lines..." className="mt-1" rows={3} />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <Tabs defaultValue="upload">
                <TabsList className="bg-slate-100">
                  <TabsTrigger value="upload"><UploadCloud size={13} className="mr-1" /> Upload</TabsTrigger>
                  <TabsTrigger value="db"><Database size={13} className="mr-1" /> Database</TabsTrigger>
                  <TabsTrigger value="api"><Terminal size={13} className="mr-1" /> API</TabsTrigger>
                  <TabsTrigger value="cloud"><Cloud size={13} className="mr-1" /> Cloud</TabsTrigger>
                </TabsList>
                <TabsContent value="upload" className="mt-4">
                  <label className="block border-2 border-dashed border-slate-300 rounded-xl p-10 text-center hover:border-indigo-400 cursor-pointer bg-slate-50/50">
                    <input type="file" className="hidden" data-testid="wiz-upload-input"
                           onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} />
                    <UploadCloud size={32} className="mx-auto text-slate-400" />
                    <div className="font-heading font-semibold text-slate-900 mt-3">Drag & drop files here</div>
                    <div className="text-xs text-slate-500 mt-1">Supports CSV, Excel, JSON, Parquet, ZIP (Max 5GB)</div>
                    <Button type="button" variant="outline" className="mt-4">Browse Files</Button>
                    {fileName && <div className="mt-3 text-xs text-emerald-700 flex items-center justify-center gap-1"><Check size={12} /> {fileName}</div>}
                  </label>
                </TabsContent>
                <TabsContent value="db" className="mt-4">
                  <div className="grid md:grid-cols-2 gap-3">
                    <Input placeholder="Host" /><Input placeholder="Port" /><Input placeholder="Database" /><Input placeholder="Table / query" />
                  </div>
                </TabsContent>
                <TabsContent value="api" className="mt-4">
                  <div className="grid md:grid-cols-3 gap-3">
                    <Input placeholder="Method (GET)" className="md:col-span-1" />
                    <Input placeholder="Endpoint URL" className="md:col-span-2" />
                    <Textarea placeholder="Headers (JSON)" className="md:col-span-3" rows={3} />
                  </div>
                </TabsContent>
                <TabsContent value="cloud" className="mt-4">
                  <div className="grid md:grid-cols-2 gap-3">
                    <Input placeholder="Bucket / Container" /><Input placeholder="Path" />
                  </div>
                </TabsContent>
              </Tabs>

              <div className="grid md:grid-cols-3 gap-3">
                <div>
                  <Label>Format</Label>
                  <Select value={form.format} onValueChange={(v) => upd("format", v)}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>{["CSV", "JSON", "Excel", "Parquet", "API"].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-slate-500">Auto-extracted metadata. Review and add tags.</p>
                <Button variant="outline" onClick={genMetadata} data-testid="wiz-ai-generate">
                  <Sparkles size={13} className="mr-1" /> Generate with AI Copilot
                </Button>
              </div>
              <div>
                <Label>Keywords / Tags (comma-separated)</Label>
                <Input value={form.keywords} onChange={(e) => upd("keywords", e.target.value)}
                       placeholder="Agriculture, Crop, Production, District" className="mt-1" />
              </div>
              {aiSuggestion && (
                <div className="border border-indigo-100 bg-indigo-50/50 rounded-lg p-3 text-sm whitespace-pre-wrap">
                  <div className="text-[10px] uppercase tracking-widest text-indigo-700 mb-1">Copilot suggestion</div>
                  {aiSuggestion}
                </div>
              )}
            </div>
          )}

          {step === 3 && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-slate-500">Define fields and their meanings.</p>
                <Button variant="outline" size="sm" onClick={() => setFields([...fields, { name: "new_field", dtype: "string", description: "", pii: false }])}>+ Add field</Button>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Field</TableHead><TableHead>Type</TableHead>
                    <TableHead>Description</TableHead><TableHead>PII</TableHead><TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((f, i) => (
                    <TableRow key={i}>
                      <TableCell><Input value={f.name} onChange={(e) => setFields(fields.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} className="font-mono-tab" /></TableCell>
                      <TableCell>
                        <Select value={f.dtype} onValueChange={(v) => setFields(fields.map((x, j) => j === i ? { ...x, dtype: v } : x))}>
                          <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                          <SelectContent>{["string", "integer", "float", "date", "boolean"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell><Input value={f.description} onChange={(e) => setFields(fields.map((x, j) => j === i ? { ...x, description: e.target.value } : x))} /></TableCell>
                      <TableCell><input type="checkbox" checked={f.pii} onChange={(e) => setFields(fields.map((x, j) => j === i ? { ...x, pii: e.target.checked } : x))} /></TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => setFields(fields.filter((_, j) => j !== i))}><X size={12} /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {step === 4 && (
            <RadioGroup value={form.access_level} onValueChange={(v) => upd("access_level", v)} className="space-y-3">
              {[
                { v: "open", t: "Open", d: "Available to all — publicly downloadable" },
                { v: "restricted", t: "Restricted", d: "Available to authorised users" },
                { v: "private", t: "Private", d: "Available to specific users" },
                { v: "confidential", t: "Confidential", d: "Highly sensitive data" },
              ].map((o) => (
                <label key={o.v} className={`flex items-start gap-3 border rounded-lg p-3 cursor-pointer transition ${form.access_level === o.v ? "border-indigo-500 bg-indigo-50/60" : "border-slate-200 hover:border-slate-300"}`}>
                  <RadioGroupItem value={o.v} className="mt-0.5" data-testid={`wiz-access-${o.v}`} />
                  <div>
                    <div className="font-medium text-sm text-slate-900">{o.t}</div>
                    <div className="text-xs text-slate-500">{o.d}</div>
                  </div>
                </label>
              ))}
            </RadioGroup>
          )}

          {step === 5 && (
            <div className="grid md:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-lg p-4">
                <div className="text-[10px] uppercase tracking-widest text-slate-500">Overall Score</div>
                <div className="font-heading text-5xl text-emerald-700 mt-1">76<span className="text-xl text-slate-400">/100</span></div>
                <div className="text-xs text-emerald-700 mt-1">Good</div>
                <div className="mt-3 space-y-2">
                  {["Completeness", "Consistency", "Accuracy", "Validity", "Uniqueness"].map((k, i) => (
                    <div key={k}>
                      <div className="flex justify-between text-xs"><span>{k}</span><span className="font-mono-tab">{[80, 75, 78, 74, 82][i]}%</span></div>
                      <Progress value={[80, 75, 78, 74, 82][i]} className="h-1 mt-1" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="border border-slate-200 rounded-lg p-4">
                <div className="text-[10px] uppercase tracking-widest text-slate-500">Issues Found</div>
                <div className="mt-2 space-y-2 text-sm">
                  {[["Missing Values", 124, "rose"], ["Duplicate Records", 25, "amber"], ["Invalid Data Types", 12, "amber"], ["Outliers", 18, "slate"]].map(([k, v, c]) => (
                    <div key={k} className="flex justify-between border-b border-slate-100 py-1.5 last:border-0">
                      <span className="text-slate-600">{k}</span>
                      <span className={`font-mono-tab font-semibold text-${c}-600`}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="text-center py-8">
              <div className="font-heading text-6xl text-emerald-700">82<span className="text-xl text-slate-400">/100</span></div>
              <div className="mt-2 inline-block text-xs px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">Silver → Gold ready</div>
              <p className="text-sm text-slate-500 mt-4 max-w-md mx-auto">
                Your dataset meets most AI-readiness signals. Add sample labels and unit tests to reach Gold.
              </p>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-lg p-4">
                <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Review Summary</div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {[
                    ["Dataset Name", form.name || "—"],
                    ["Department", (depts || []).find((d) => d.id === form.department_id)?.name || "—"],
                    ["Domain", form.domain || "—"],
                    ["Access Level", form.access_level],
                    ["Records", "2,45,678 (est.)"],
                    ["Quality Score", "76 / 100"],
                    ["AI Readiness", "82 / 100"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-slate-100 py-1.5">
                      <span className="text-slate-500">{k}</span>
                      <span className="text-slate-800 font-medium">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" data-testid="wiz-confirm" defaultChecked /> I confirm that the information provided is correct.
              </label>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={prev} disabled={step === 0} data-testid="wiz-back-btn">
              <ChevronLeft size={13} className="mr-1" /> Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={next} className="bg-indigo-900 text-white" data-testid="wiz-next-btn">
                Next <ChevronRight size={13} className="ml-1" />
              </Button>
            ) : (
              <Button onClick={submit} disabled={creating || !form.name || !form.department_id}
                      className="bg-indigo-900 text-white" data-testid="wiz-submit-btn">
                {creating ? "Submitting…" : "Submit for Approval"}
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
