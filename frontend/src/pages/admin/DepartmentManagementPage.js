import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Plus } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { statusMeta } from "@/lib/meta";
import { toast } from "sonner";

export default function DepartmentManagementPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["depts"], queryFn: async () => (await api.get("/departments")).data });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", description: "" });

  const create = async () => {
    try {
      await api.post("/departments", form);
      toast.success("Department created");
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["depts"] });
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed");
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={["Administer", "Departments"]}
        title="Department Management"
        subtitle="Configure participating government departments."
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-900 text-white" data-testid="add-dept-btn"><Plus size={14} className="mr-1" /> Add Department</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add new department</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" /></div>
                <div><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="mt-1" /></div>
                <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1" /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={create} className="bg-indigo-900 text-white">Create</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <div className="surface overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Department</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Nodal Officer</TableHead>
              <TableHead>Datasets</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(data || []).map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-900 grid place-items-center"><Building2 size={14} /></div>
                  {d.name}
                </TableCell>
                <TableCell><span className="text-xs font-mono-tab bg-slate-100 px-1.5 py-0.5 rounded">{d.code}</span></TableCell>
                <TableCell className="text-sm text-slate-500">{d.nodal_officer || "—"}</TableCell>
                <TableCell>{d.datasets_count}</TableCell>
                <TableCell><span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusMeta[d.status || "active"]}`}>{d.status || "active"}</span></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
