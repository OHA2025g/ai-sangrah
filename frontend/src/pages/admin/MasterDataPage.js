import React from "react";
import PageHeader from "@/components/shared/PageHeader";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { statusMeta } from "@/lib/meta";

const DOMAINS = [
  { name: "Agriculture", desc: "AI, agriculture-related data", status: "active" },
  { name: "Health", desc: "Public health and medical data", status: "active" },
  { name: "Revenue", desc: "Land, property, revenue records", status: "active" },
  { name: "Education", desc: "Schools, colleges, literacy data", status: "active" },
  { name: "Transport", desc: "Roads, vehicles, transit", status: "active" },
  { name: "Urban", desc: "Municipal, planning, smart city", status: "active" },
  { name: "Energy", desc: "Power and renewable energy", status: "active" },
  { name: "Water", desc: "Rivers, groundwater, irrigation", status: "active" },
];

const SECTORS = ["Public", "Private", "Academic", "Non-profit"];
const TAGS = ["AI Ready", "Government Priority", "Open Data", "Restricted", "Critical Infrastructure"];
const CLASSIFICATIONS = ["Public", "Internal", "Confidential", "Restricted"];

export default function MasterDataPage() {
  return (
    <div>
      <PageHeader
        breadcrumbs={["Administer", "Master Data"]}
        title="Master Data Management"
        subtitle="Domains, sectors, tags, classifications and taxonomy."
      />
      <Tabs defaultValue="domains">
        <TabsList className="bg-slate-100">
          <TabsTrigger value="domains">Domains</TabsTrigger>
          <TabsTrigger value="sectors">Sectors</TabsTrigger>
          <TabsTrigger value="tags">Tags</TabsTrigger>
          <TabsTrigger value="classifications">Classifications</TabsTrigger>
        </TabsList>
        <TabsContent value="domains" className="mt-4">
          <div className="surface overflow-hidden">
            <Table>
              <TableHeader><TableRow><TableHead>Domain</TableHead><TableHead>Description</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {DOMAINS.map((d) => (
                  <TableRow key={d.name}>
                    <TableCell className="font-medium">{d.name}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{d.desc}</TableCell>
                    <TableCell><span className={`text-[10px] px-2 py-0.5 rounded-full border ${statusMeta[d.status]}`}>{d.status}</span></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="sectors" className="mt-4">
          <div className="surface p-6 flex flex-wrap gap-2">
            {SECTORS.map((s) => <span key={s} className="px-3 py-1.5 border border-slate-200 rounded-full text-sm">{s}</span>)}
          </div>
        </TabsContent>
        <TabsContent value="tags" className="mt-4">
          <div className="surface p-6 flex flex-wrap gap-2">
            {TAGS.map((t) => <span key={t} className="px-3 py-1.5 border border-indigo-200 bg-indigo-50 text-indigo-900 rounded-full text-sm">{t}</span>)}
          </div>
        </TabsContent>
        <TabsContent value="classifications" className="mt-4">
          <div className="surface p-6 flex flex-wrap gap-2">
            {CLASSIFICATIONS.map((c) => <span key={c} className="px-3 py-1.5 border border-slate-200 rounded-full text-sm">{c}</span>)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
