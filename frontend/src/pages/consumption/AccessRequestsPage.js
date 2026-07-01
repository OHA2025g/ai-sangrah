import React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { statusMeta, relTime } from "@/lib/meta";

export default function AccessRequestsPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["access"], queryFn: async () => (await api.get("/access-requests")).data });
  const items = data || [];
  const [tab, setTab] = React.useState("received");
  const filter = (s) => items.filter((a) => a.status === s);

  const decide = async (id, status) => {
    await api.patch(`/access-requests/${id}`, { status });
    qc.invalidateQueries({ queryKey: ["access"] });
    toast.success(`Request ${status}`);
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={["Consume", "Access Requests"]}
        title="Access Requests"
        subtitle="Manage access requests received for datasets you own."
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-slate-100">
          <TabsTrigger value="received">Received ({filter("pending").length})</TabsTrigger>
          <TabsTrigger value="approved">Approved ({filter("approved").length})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({filter("rejected").length})</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          <div className="surface overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Requester</TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Dataset</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.filter((a) => tab === "received" ? a.status === "pending" : a.status === tab).map((a) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.requester_name}</TableCell>
                    <TableCell>{a.organization}</TableCell>
                    <TableCell className="text-xs text-slate-500">{a.purpose}</TableCell>
                    <TableCell>{a.dataset_name}</TableCell>
                    <TableCell className="text-xs text-slate-500">{relTime(a.created_at)}</TableCell>
                    <TableCell><span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusMeta[a.status]}`}>{a.status}</span></TableCell>
                    <TableCell>
                      {a.status === "pending" && (
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => decide(a.id, "approved")} data-testid={`ar-approve-${a.id}`}>Approve</Button>
                          <Button size="sm" variant="outline" onClick={() => decide(a.id, "rejected")}>Reject</Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
