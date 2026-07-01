import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle2, XCircle, RotateCcw, ArrowLeft } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { fmt, statusMeta, relTime, tierMeta } from "@/lib/meta";

const stageLabels = {
  nodal_officer: "Nodal Officer Review",
  data_steward: "Data Steward Review",
  compliance: "Compliance Review",
  security: "Security Review",
  final: "Final Approval",
};

export default function ApprovalReview() {
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [decision, setDecision] = useState("approve");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data } = useQuery({
    queryKey: ["approval", id], queryFn: async () => (await api.get(`/approvals/${id}`)).data,
  });
  const a = data?.approval;
  const d = data?.dataset;

  const submit = async () => {
    setSubmitting(true);
    try {
      await api.post(`/approvals/${id}/decision`, { decision, comment });
      toast.success(`Decision submitted: ${decision}`);
      qc.invalidateQueries({ queryKey: ["approvals"] });
      nav("/approvals");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (!a || !d) return <div className="text-slate-500 p-4">Loading approval…</div>;

  return (
    <div>
      <Link to="/approvals" className="text-xs text-slate-500 hover:text-indigo-700 flex items-center gap-1 mb-3">
        <ArrowLeft size={12} /> Back to inbox
      </Link>
      <PageHeader
        breadcrumbs={["Contribute", "Approvals", d.name]}
        title={`Review Dataset: ${d.name}`}
        subtitle={`${d.department_name} • Owner: ${d.owner_name} • Submitted ${relTime(a.submitted_at)}`}
      />

      <Tabs defaultValue="details">
        <TabsList className="bg-slate-100">
          <TabsTrigger value="details" data-testid="review-tab-details">Details</TabsTrigger>
          <TabsTrigger value="dictionary">Data Dictionary</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
          <TabsTrigger value="ai">AI Readiness</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="timeline" data-testid="review-tab-timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="surface p-5 lg:col-span-2">
              <h3 className="font-heading font-semibold text-slate-900">Basic Information</h3>
              <p className="text-sm text-slate-500 mt-2">{d.description}</p>
              <div className="grid grid-cols-2 gap-2 mt-4 text-sm">
                <Info label="Owner" value={d.owner_name} />
                <Info label="Access Level" value={d.access_level} />
                <Info label="Records" value={fmt(d.records)} />
                <Info label="Update Frequency" value={d.update_frequency} />
                <Info label="Time Period" value={`${d.time_period_start} → ${d.time_period_end}`} />
                <Info label="Purpose" value={d.business_purpose} />
              </div>
            </div>
            <div className="surface p-5 text-center">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Quality Score</div>
              <div className="kpi-value text-4xl text-slate-900 mt-1">{d.quality?.overall}<span className="text-slate-400 text-lg">/100</span></div>
              <div className="mt-4 text-[10px] uppercase tracking-widest text-slate-500">AI Readiness</div>
              <div className="kpi-value text-4xl text-emerald-700 mt-1">{d.ai_readiness?.score}<span className="text-slate-400 text-lg">/100</span></div>
              <div className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full border ${tierMeta[d.ai_readiness?.tier]?.cls}`}>
                {tierMeta[d.ai_readiness?.tier]?.label}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="dictionary" className="mt-4">
          <div className="surface p-4">
            {(d.schema_fields || []).map((f) => (
              <div key={f.name} className="flex justify-between border-b border-slate-100 py-2 last:border-0 text-sm">
                <div>
                  <div className="font-mono-tab text-xs font-semibold text-slate-900">{f.name}</div>
                  <div className="text-xs text-slate-500">{f.description}</div>
                </div>
                <div className="font-mono-tab text-xs bg-slate-100 h-min px-1.5 py-0.5 rounded">{f.dtype}</div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="quality" className="mt-4">
          <div className="surface p-5">
            <p className="text-sm text-slate-600 mb-2">Overall quality score: <strong>{d.quality?.overall}/100</strong></p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              {Object.entries(d.quality || {}).filter(([k]) => !["missing_values", "duplicate_records", "invalid_types", "outliers"].includes(k)).map(([k, v]) => (
                <div key={k} className="border border-slate-100 rounded-lg p-2.5">
                  <div className="text-[10px] uppercase tracking-widest text-slate-500">{k.replace("_", " ")}</div>
                  <div className="font-mono-tab text-slate-900 font-semibold mt-1">{v}%</div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ai" className="mt-4">
          <div className="surface p-5">
            <p className="text-sm text-slate-600 mb-3">AI Readiness signals for AI/ML consumption.</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
              {Object.entries(d.ai_readiness || {}).filter(([k]) => k !== "tier" && k !== "score").map(([k, v]) => (
                <div key={k} className="border border-slate-100 rounded-lg p-2.5">
                  <div className="text-[10px] uppercase tracking-widest text-slate-500">{k.replace("_", " ")}</div>
                  <div className="font-mono-tab text-slate-900 font-semibold mt-1">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="compliance" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {Object.entries(d.compliance || {}).map(([k, v]) => (
              <div key={k} className="surface p-4">
                <div className="text-[10px] uppercase tracking-widest text-slate-500">{k.replace("_", " ")}</div>
                <div className={`font-heading font-semibold mt-1 ${v === "compliant" ? "text-emerald-700" : "text-amber-700"}`}>
                  {v === "compliant" ? "✓ Compliant" : v}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="mt-4">
          <div className="surface p-5">
            <h3 className="font-heading font-semibold text-slate-900 mb-3">Approval Timeline</h3>
            <div className="relative pl-6">
              <div className="absolute left-2 top-0 bottom-0 w-px bg-slate-200" />
              <div className="mb-4">
                <div className="absolute left-0 w-4 h-4 rounded-full bg-indigo-900 border-4 border-white" />
                <div className="text-sm font-medium text-slate-900">Submitted by {a.submitted_by}</div>
                <div className="text-[11px] text-slate-500">{relTime(a.submitted_at)}</div>
              </div>
              {(a.steps || []).map((s, i) => {
                const active = a.current_stage === s.step && a.status !== "approved" && a.status !== "rejected";
                const done = s.status !== "pending";
                return (
                  <div key={s.step} className="mb-4 relative">
                    <div className={`absolute left-0 w-4 h-4 rounded-full border-4 border-white ${
                      done ? "bg-emerald-500" : active ? "bg-indigo-900 stripe-anim" : "bg-slate-300"
                    }`} />
                    <div className="text-sm font-medium text-slate-900">{stageLabels[s.step]}</div>
                    <div className="text-[11px] text-slate-500">
                      {s.reviewer ? `${s.reviewer} • ` : ""}{s.status}{s.completed_at ? ` • ${relTime(s.completed_at)}` : ""}
                    </div>
                    {s.comment && <div className="text-xs text-slate-600 mt-1 border-l-2 border-slate-200 pl-2">{s.comment}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="surface p-5 mt-4">
        <h3 className="font-heading font-semibold text-slate-900 mb-3">Your Decision — {stageLabels[a.current_stage]}</h3>
        <RadioGroup value={decision} onValueChange={setDecision} className="grid grid-cols-3 gap-2">
          {[
            { v: "approve", i: CheckCircle2, l: "Approve" },
            { v: "reject", i: XCircle, l: "Reject" },
            { v: "request_changes", i: RotateCcw, l: "Request Changes" },
          ].map((o) => {
            const Icon = o.i;
            return (
              <label key={o.v} className={`flex items-center gap-2 border rounded-lg p-3 cursor-pointer transition ${decision === o.v ? "border-indigo-500 bg-indigo-50/70" : "border-slate-200"}`}>
                <RadioGroupItem value={o.v} data-testid={`decision-${o.v}`} />
                <Icon size={16} />
                <span className="text-sm font-medium">{o.l}</span>
              </label>
            );
          })}
        </RadioGroup>
        <Textarea placeholder="Leave a comment for the applicant..." value={comment} onChange={(e) => setComment(e.target.value)} className="mt-3" data-testid="decision-comment" />
        <div className="mt-4 flex justify-end">
          <Button onClick={submit} disabled={submitting || a.status === "approved" || a.status === "rejected"}
                  className="bg-indigo-900 hover:bg-indigo-800 text-white" data-testid="decision-submit-btn">
            {submitting ? "Submitting…" : "Submit Decision"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="flex justify-between border-b border-slate-100 py-1.5 last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-800 font-medium text-right">{String(value ?? "—")}</span>
    </div>
  );
}
