import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, FileArchive } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/meta";

export default function DownloadsPage() {
  const { data } = useQuery({ queryKey: ["mp"], queryFn: async () => (await api.get("/datasets/marketplace")).data });
  const items = (data?.most_downloaded || []).slice(0, 10);
  return (
    <div>
      <PageHeader
        breadcrumbs={["Consume", "Downloads"]}
        title="Download Center"
        subtitle="Your recent and available dataset downloads."
      />
      <div className="surface overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dataset</TableHead>
              <TableHead>Format</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Access</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">{d.name}</TableCell>
                <TableCell><span className="text-xs font-mono-tab bg-slate-100 px-1.5 py-0.5 rounded">{d.format}</span></TableCell>
                <TableCell>{d.file_size_mb} MB</TableCell>
                <TableCell className="capitalize">{d.access_level}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" data-testid={`dl-btn-${d.id}`}>
                    <Download size={12} className="mr-1" /> Download
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
