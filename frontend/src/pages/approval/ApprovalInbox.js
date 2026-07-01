import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Search, Filter, Clock, CheckCircle2, XCircle } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { statusMeta, relTime } from "@/lib/meta";

export default function ApprovalInbox() {
  const [tab, setTab] = useState("pending");
  const { data: all } = useQuery({ queryKey: ["approvals"], queryFn: async () => (await api.get("/approvals/inbox")).data });
  const items = (all || []).filter((a) => {
    if (tab === "pending") return a.status === "pending" || a.status === "in_progress";
    if (tab === "completed") return a.status === "approved" || a.status === "rejected";
    return true;
  });

  return (
    <div>
      <PageHeader
        breadcrumbs={["Contribute", "Approval Inbox"]}
        title="Approval Inbox"
        subtitle="Datasets awaiting your action across the review workflow."
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-slate-100">
          <TabsTrigger value="pending" data-testid="inbox-tab-pending">Pending ({(all || []).filter((a) => a.status === "pending" || a.status === "in_progress").length})</TabsTrigger>
          <TabsTrigger value="completed" data-testid="inbox-tab-completed">Completed ({(all || []).filter((a) => a.status === "approved" || a.status === "rejected").length})</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          <div className="surface overflow-hidden">
            <div className="p-3 border-b border-slate-100 flex gap-2">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input placeholder="Search dataset…" className="pl-8" data-testid="inbox-search" />
              </div>
            </div>
            <div className="divide-y divide-slate-100">
              {items.map((a) => (
                <Link key={a.id} to={`/approvals/${a.id}`} className="flex items-center gap-4 p-4 hover:bg-slate-50" data-testid={`inbox-item-${a.id}`}>
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-900 grid place-items-center">
                    {a.status === "approved" ? <CheckCircle2 size={16} /> : a.status === "rejected" ? <XCircle size={16} /> : <Clock size={16} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-900">{a.dataset_name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {a.department_name} • Submitted by {a.submitted_by} • {relTime(a.submitted_at)}
                    </div>
                  </div>
                  <div className="hidden md:block text-xs text-slate-500">Stage: <span className="text-slate-800 font-medium">{a.current_stage.replace("_", " ")}</span></div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusMeta[a.status]}`}>{a.status}</span>
                </Link>
              ))}
              {items.length === 0 && <div className="p-10 text-center text-slate-400 text-sm">No approvals in this bucket.</div>}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
