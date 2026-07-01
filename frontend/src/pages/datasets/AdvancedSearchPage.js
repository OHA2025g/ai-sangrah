import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Sparkles, Save, History } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const savedSearches = [
  "AI-ready agriculture datasets published last quarter",
  "Open-access health datasets with more than 100K records",
  "Datasets with PII masked, published this year",
];

const recentSearches = ["soil health", "irrigation coverage", "vaccination", "land records"];

export default function AdvancedSearchPage() {
  const nav = useNavigate();
  const { data: depts } = useQuery({ queryKey: ["depts"], queryFn: async () => (await api.get("/departments")).data });

  const [form, setForm] = useState({
    keywords: "", department: "any", domain: "any", access: "any", tier: "any", format: "any",
  });

  const submit = (e) => {
    e?.preventDefault?.();
    const q = new URLSearchParams();
    if (form.keywords) q.set("q", form.keywords);
    if (form.department && form.department !== "any") q.set("department_id", form.department);
    if (form.domain && form.domain !== "any") q.set("domain", form.domain);
    if (form.access && form.access !== "any") q.set("access_level", form.access);
    if (form.tier && form.tier !== "any") q.set("tier", form.tier);
    nav(`/search/results?${q.toString()}`);
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={["Discover", "Advanced Search"]}
        title="Advanced Dataset Search"
        subtitle="Combine natural language, semantic and metadata filters to find the right dataset."
      />

      <Tabs defaultValue="hybrid">
        <TabsList className="bg-slate-100">
          <TabsTrigger value="hybrid" data-testid="search-tab-hybrid">Hybrid</TabsTrigger>
          <TabsTrigger value="nl" data-testid="search-tab-nl">Natural Language</TabsTrigger>
          <TabsTrigger value="semantic" data-testid="search-tab-semantic">Semantic / Vector</TabsTrigger>
          <TabsTrigger value="metadata" data-testid="search-tab-metadata">Metadata</TabsTrigger>
        </TabsList>

        <TabsContent value="hybrid" className="mt-4">
          <form onSubmit={submit} className="surface p-6 space-y-5">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                data-testid="advsearch-keywords"
                placeholder="Enter keywords, questions or phrases..."
                className="pl-10 h-12 text-base"
                value={form.keywords}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Department</Label>
                <Select value={form.department} onValueChange={(v) => setForm({ ...form, department: v })}>
                  <SelectTrigger data-testid="advsearch-dept" className="mt-1"><SelectValue placeholder="Any" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">All Departments</SelectItem>
                    {(depts || []).map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Domain</Label>
                <Select value={form.domain} onValueChange={(v) => setForm({ ...form, domain: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Any" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Domain</SelectItem>
                    {["Agriculture", "Health", "Revenue", "Education", "Transport", "Urban", "Energy", "Water Resources", "Industries", "Tribal"].map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Access Level</Label>
                <Select value={form.access} onValueChange={(v) => setForm({ ...form, access: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Any" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any</SelectItem>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="restricted">Restricted</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="confidential">Confidential</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>AI Readiness</Label>
                <Select value={form.tier} onValueChange={(v) => setForm({ ...form, tier: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Any" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Tier</SelectItem>
                    <SelectItem value="gold">Gold</SelectItem>
                    <SelectItem value="silver">Silver</SelectItem>
                    <SelectItem value="bronze">Bronze</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Format</Label>
                <Select value={form.format} onValueChange={(v) => setForm({ ...form, format: v })}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Any" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Format</SelectItem>
                    <SelectItem value="CSV">CSV</SelectItem>
                    <SelectItem value="JSON">JSON</SelectItem>
                    <SelectItem value="Excel">Excel</SelectItem>
                    <SelectItem value="API">API</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Date Range</Label>
                <Input type="date" className="mt-1" data-testid="advsearch-date" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <Sparkles size={12} className="text-indigo-600" /> AI-Powered Search — combines semantic + metadata + vector matching
              </div>
              <div className="flex gap-2">
                <Button variant="outline" type="button" data-testid="advsearch-clear-btn"
                        onClick={() => setForm({ keywords: "", department: "any", domain: "any", access: "any", tier: "any", format: "any" })}>
                  Clear
                </Button>
                <Button type="submit" className="bg-indigo-900 hover:bg-indigo-800 text-white" data-testid="advsearch-submit-btn">
                  Search
                </Button>
              </div>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="nl" className="mt-4">
          <div className="surface p-6">
            <Label>Ask in plain English</Label>
            <Input placeholder="e.g. Show me AI-ready irrigation datasets updated in 2024" className="mt-2 h-12" data-testid="nl-search" />
            <p className="text-xs text-slate-500 mt-2">Powered by AI Sangrah Copilot. Interprets intent and returns matching datasets.</p>
            <Button className="mt-3 bg-indigo-900 text-white">Ask</Button>
          </div>
        </TabsContent>

        <TabsContent value="semantic" className="mt-4">
          <div className="surface p-6">
            <Label>Paste text, description or dataset URL to find similar</Label>
            <textarea className="mt-2 w-full h-24 border border-slate-200 rounded-lg p-3 text-sm" data-testid="semantic-search" />
            <Button className="mt-3 bg-indigo-900 text-white">Find similar</Button>
          </div>
        </TabsContent>

        <TabsContent value="metadata" className="mt-4">
          <div className="surface p-6 grid md:grid-cols-2 gap-4 text-sm">
            <div><Label>Owner email</Label><Input className="mt-1" placeholder="owner@dept.gov.in" /></div>
            <div><Label>Records &gt;</Label><Input type="number" className="mt-1" /></div>
            <div><Label>Update frequency</Label><Input className="mt-1" placeholder="monthly" /></div>
            <div><Label>License</Label><Input className="mt-1" placeholder="Government Open License" /></div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        <div className="surface p-5">
          <div className="flex items-center gap-2 text-sm font-heading font-semibold text-slate-900"><Save size={14} /> Saved Searches</div>
          <ul className="mt-3 space-y-2 text-sm">
            {savedSearches.map((s) => (
              <li key={s} className="flex justify-between items-center border border-slate-100 rounded-lg p-2.5">
                <span className="text-slate-700">{s}</span>
                <Button variant="ghost" size="sm">Run</Button>
              </li>
            ))}
          </ul>
        </div>
        <div className="surface p-5">
          <div className="flex items-center gap-2 text-sm font-heading font-semibold text-slate-900"><History size={14} /> Recent Searches</div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {recentSearches.map((s) => (
              <button
                key={s}
                onClick={() => nav(`/search/results?q=${encodeURIComponent(s)}`)}
                className="text-xs px-2.5 py-1 rounded-full border border-slate-200 hover:border-indigo-300"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
