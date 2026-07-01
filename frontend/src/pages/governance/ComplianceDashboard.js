import React from "react";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, Scale, Building2, FileText, AlertTriangle } from "lucide-react";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import KpiCard from "@/components/shared/KpiCard";
import { fmt } from "@/lib/meta";

export default function ComplianceDashboard() {
  const { data: stats } = useQuery({ queryKey: ["stats-exec"], queryFn: async () => (await api.get("/stats/executive")).data });
  const k = stats?.kpis || {};
  const frameworks = [
    { name: "DPDP Act 2023", code: "DPDP", desc: "Digital Personal Data Protection Act compliance", pct: 96, icon: Scale },
    { name: "IT Act 2000", code: "IT", desc: "Information Technology Act adherence", pct: 98, icon: FileText },
    { name: "CERT-In Guidelines", code: "CERT", desc: "Cyber security controls & incident reporting", pct: 92, icon: ShieldCheck },
    { name: "GIGW 3.0", code: "GIGW", desc: "Guidelines for Indian Government Websites", pct: 94, icon: Building2 },
  ];

  return (
    <div>
      <PageHeader
        breadcrumbs={["Govern", "Compliance"]}
        title="Compliance Dashboard"
        subtitle="Continuous compliance across DPDP Act, IT Act, CERT-In and GIGW."
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Overall Compliance" value={`${k.compliance_pct || 96}%`} icon={ShieldCheck} accent="emerald" delta={2} />
        <KpiCard label="Pending Actions" value={2} icon={AlertTriangle} accent="amber" />
        <KpiCard label="Open Audits" value={1} icon={FileText} accent="indigo" />
        <KpiCard label="Policies" value={12} icon={Scale} accent="blue" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {frameworks.map((f) => (
          <div key={f.code} className="surface p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 grid place-items-center">
                <f.icon size={18} />
              </div>
              <div>
                <div className="font-heading font-semibold text-slate-900">{f.name}</div>
                <div className="text-xs text-slate-500">{f.desc}</div>
              </div>
              <div className="ml-auto text-right">
                <div className="font-heading text-2xl text-emerald-700">{f.pct}%</div>
                <div className="text-[10px] uppercase tracking-widest text-emerald-700">Compliant</div>
              </div>
            </div>
            <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400" style={{ width: `${f.pct}%` }} />
            </div>
          </div>
        ))}
      </div>

      <div className="surface p-5 mt-6">
        <h3 className="font-heading font-semibold text-slate-900 mb-3">Evidence Repository</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          {[
            "DPDP Consent Records — 45 datasets",
            "PII Masking Reports — Q4 2024",
            "CERT-In Incident Logs — 0 open",
            "GIGW Accessibility Audit — Passed",
            "Encryption at rest — AES-256",
            "Access Review — 12 users audited",
          ].map((t) => (
            <div key={t} className="border border-slate-200 rounded-lg p-3 flex items-start gap-2">
              <FileText size={14} className="text-slate-400 mt-0.5" />
              <span className="text-slate-700">{t}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
