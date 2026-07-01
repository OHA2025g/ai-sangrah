import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UserPlus, Search } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { statusMeta } from "@/lib/meta";
import { roleMeta } from "@/lib/meta";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function UserManagementPage() {
  const [q, setQ] = useState("");
  const [openNew, setOpenNew] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", role: "researcher", password: "sangrah@123" });
  const { data: users, refetch } = useQuery({ queryKey: ["users"], queryFn: async () => (await api.get("/users")).data });
  const filtered = (users || []).filter((u) => !q || u.full_name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()));

  const create = async () => {
    try {
      await api.post("/users", form);
      toast.success("User created");
      setOpenNew(false);
      refetch();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Failed");
    }
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={["Administer", "Users & Roles"]}
        title="User Management"
        subtitle="Manage users, roles and access permissions."
        actions={
          <Dialog open={openNew} onOpenChange={setOpenNew}>
            <DialogTrigger asChild>
              <Button className="bg-indigo-900 text-white" data-testid="add-user-btn"><UserPlus size={14} className="mr-1" /> Add User</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add new user</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div><Label>Full name</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="mt-1" data-testid="new-user-name" /></div>
                <div><Label>Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1" data-testid="new-user-email" /></div>
                <div>
                  <Label>Role</Label>
                  <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                    <SelectTrigger className="mt-1" data-testid="new-user-role"><SelectValue /></SelectTrigger>
                    <SelectContent>{Object.entries(roleMeta).map(([k, m]) => <SelectItem key={k} value={k}>{m.label}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div><Label>Temporary password</Label><Input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1" /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpenNew(false)}>Cancel</Button>
                <Button onClick={create} className="bg-indigo-900 text-white" data-testid="new-user-save">Create user</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="surface p-3 mb-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users…" className="pl-9" data-testid="user-search" />
        </div>
      </div>

      <div className="surface overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.full_name}</TableCell>
                <TableCell className="text-slate-500">{u.email}</TableCell>
                <TableCell>{roleMeta[u.role]?.label || u.role}</TableCell>
                <TableCell>{u.department_name || "—"}</TableCell>
                <TableCell><span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusMeta[u.status || "active"]}`}>{u.status || "active"}</span></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
