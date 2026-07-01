import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { statusMeta, relTime } from "@/lib/meta";

export default function MetadataRepository() {
  const [q, setQ] = React.useState("");
  const { data } = useQuery({ queryKey: ["datasets-meta"], queryFn: async () => (await api.get("/datasets?limit=100")).data });
  const rows = (data?.items || []).filter((d) => !q || d.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader
        breadcrumbs={["Govern", "Metadata Repository"]}
        title="Metadata Repository"
        subtitle="Centralised catalog of every dataset's metadata across Gujarat."
      />
      <div className="surface overflow-hidden">
        <div className="p-3 border-b border-slate-100">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search metadata…" className="pl-9" data-testid="meta-search" />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dataset</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Domain</TableHead>
              <TableHead>Updated</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">
                  <Link to={`/datasets/${d.id}`} className="text-indigo-700 hover:underline">{d.name}</Link>
                </TableCell>
                <TableCell>{d.department_name}</TableCell>
                <TableCell>{d.domain}</TableCell>
                <TableCell className="text-xs text-slate-500">{relTime(d.updated_at)}</TableCell>
                <TableCell><span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusMeta[d.status]}`}>{d.status}</span></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
