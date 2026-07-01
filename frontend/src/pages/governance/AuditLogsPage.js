import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Download } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { relTime } from "@/lib/meta";
import { Button } from "@/components/ui/button";

export default function AuditLogsPage() {
  const [q, setQ] = useState("");
  const [action, setAction] = useState("all");
  const { data } = useQuery({ queryKey: ["audit"], queryFn: async () => (await api.get("/audit-logs?limit=200")).data });
  const filtered = (data || []).filter((a) =>
    (!q || a.resource_name.toLowerCase().includes(q.toLowerCase()) || a.user_name.toLowerCase().includes(q.toLowerCase()))
    && (action === "all" || a.action === action)
  );
  const actions = Array.from(new Set((data || []).map((a) => a.action)));

  return (
    <div>
      <PageHeader
        breadcrumbs={["Govern", "Audit Logs"]}
        title="Audit Logs"
        subtitle="Immutable, timestamped log of every action performed across AI Sangrah."
        actions={
          <Button variant="outline" data-testid="audit-export-btn"><Download size={13} className="mr-1" /> Export</Button>
        }
      />

      <div className="surface p-3 mb-4 flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[240px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search user, dataset…" className="pl-9" data-testid="audit-search" />
        </div>
        <Select value={action} onValueChange={setAction}>
          <SelectTrigger className="w-52" data-testid="audit-action-filter"><SelectValue placeholder="All actions" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            {actions.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="surface overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Resource</TableHead>
              <TableHead>IP</TableHead>
              <TableHead>Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="text-sm">{a.user_name}</TableCell>
                <TableCell><span className="text-xs px-1.5 py-0.5 rounded bg-slate-100 font-medium">{a.action}</span></TableCell>
                <TableCell className="text-sm">{a.resource_name}</TableCell>
                <TableCell className="font-mono-tab text-xs text-slate-500">{a.ip_address || "—"}</TableCell>
                <TableCell className="text-xs text-slate-500">{relTime(a.timestamp)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
