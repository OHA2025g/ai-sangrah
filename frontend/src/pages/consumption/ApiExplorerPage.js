import React, { useState } from "react";
import { Play, Copy, Key } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const ENDPOINTS = [
  { m: "GET", p: "/api/datasets", d: "List datasets with filters" },
  { m: "GET", p: "/api/datasets/{id}", d: "Get a dataset's full metadata" },
  { m: "GET", p: "/api/datasets/{id}/preview", d: "Preview sample records" },
  { m: "POST", p: "/api/datasets", d: "Register a new dataset" },
  { m: "GET", p: "/api/stats/executive", d: "Executive KPIs" },
  { m: "POST", p: "/api/copilot/chat", d: "Ask the AI Copilot" },
];

export default function ApiExplorerPage() {
  const [active, setActive] = useState(ENDPOINTS[0]);
  const [resp, setResp] = useState("");
  const [busy, setBusy] = useState(false);

  const runIt = async () => {
    setBusy(true);
    try {
      const url = process.env.REACT_APP_BACKEND_URL + active.p.replace("{id}", "example");
      const token = localStorage.getItem("sangrah_token");
      const r = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
      const j = await r.json();
      setResp(JSON.stringify(j, null, 2));
    } catch (e) {
      setResp("Error: " + e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={["Consume", "API Explorer"]}
        title="API Explorer"
        subtitle="Try AI Sangrah's public and authenticated APIs. Swagger-compatible."
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="surface p-3 lg:col-span-1">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2 px-1">Endpoints</div>
          {ENDPOINTS.map((e) => (
            <button
              key={`${e.m}-${e.p}`}
              onClick={() => { setActive(e); setResp(""); }}
              data-testid={`api-endpoint-${e.m}-${e.p}`}
              className={`w-full text-left rounded-lg px-2.5 py-2 text-sm mb-1 flex items-center gap-2 ${active.p === e.p && active.m === e.m ? "bg-indigo-50 text-indigo-900" : "hover:bg-slate-50 text-slate-600"}`}
            >
              <span className="text-[9px] font-mono-tab px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">{e.m}</span>
              <span className="truncate font-mono-tab text-xs">{e.p}</span>
            </button>
          ))}
        </div>
        <div className="lg:col-span-3 space-y-3">
          <div className="surface p-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono-tab px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">{active.m}</span>
              <span className="font-mono-tab text-sm text-slate-800">{active.p}</span>
              <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(active.p); toast.success("Copied"); }}>
                <Copy size={12} />
              </Button>
              <Button size="sm" className="ml-auto bg-indigo-900 text-white" onClick={runIt} disabled={busy} data-testid="api-try-btn">
                <Play size={12} className="mr-1" /> {busy ? "Running…" : "Try it"}
              </Button>
            </div>
            <p className="text-xs text-slate-500 mt-2">{active.d}</p>
          </div>
          <Tabs defaultValue="params">
            <TabsList className="bg-slate-100">
              <TabsTrigger value="params">Parameters</TabsTrigger>
              <TabsTrigger value="headers">Headers</TabsTrigger>
              <TabsTrigger value="response">Response</TabsTrigger>
            </TabsList>
            <TabsContent value="params" className="mt-3">
              <div className="surface p-4">
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-1"><Input placeholder="district" /></div>
                  <div className="col-span-2 text-xs text-slate-500 pt-2">string — filter by district</div>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="headers" className="mt-3">
              <div className="surface p-4 space-y-2 text-xs font-mono-tab">
                <div><span className="text-slate-500">Authorization:</span> Bearer &lt;JWT&gt;</div>
                <div><span className="text-slate-500">Accept:</span> application/json</div>
              </div>
            </TabsContent>
            <TabsContent value="response" className="mt-3">
              <div className="surface p-4">
                <pre className="text-xs font-mono-tab whitespace-pre-wrap text-slate-700 max-h-80 overflow-auto">{resp || "// Click 'Try it' to see the response"}</pre>
              </div>
            </TabsContent>
          </Tabs>

          <div className="surface p-4">
            <div className="flex items-center gap-2 text-sm">
              <Key size={14} className="text-indigo-900" />
              <span className="font-medium text-slate-900">Your API Key</span>
              <code className="ml-2 text-xs bg-slate-100 px-2 py-0.5 rounded font-mono-tab">sk_live_gj_****_a72c</code>
              <Button variant="outline" size="sm" className="ml-auto">Regenerate</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
