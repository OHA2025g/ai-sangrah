// Central place for status/tier styling helpers
export const tierMeta = {
  gold: { label: "Gold", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  silver: { label: "Silver", cls: "bg-blue-100 text-blue-800 border-blue-200" },
  bronze: { label: "Bronze", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  not_ready: { label: "Not Ready", cls: "bg-rose-100 text-rose-800 border-rose-200" },
};

export const statusMeta = {
  published: "bg-emerald-100 text-emerald-800 border-emerald-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  under_review: "bg-amber-100 text-amber-800 border-amber-200",
  submitted: "bg-blue-100 text-blue-800 border-blue-200",
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  pending: "bg-slate-100 text-slate-700 border-slate-200",
  in_progress: "bg-blue-100 text-blue-800 border-blue-200",
  active: "bg-emerald-100 text-emerald-800 border-emerald-200",
  inactive: "bg-slate-100 text-slate-700 border-slate-200",
};

export const accessMeta = {
  open: { label: "Open", cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  restricted: { label: "Restricted", cls: "bg-amber-50 text-amber-800 border-amber-200" },
  private: { label: "Private", cls: "bg-slate-100 text-slate-700 border-slate-200" },
  confidential: { label: "Confidential", cls: "bg-rose-50 text-rose-800 border-rose-200" },
};

export const roleMeta = {
  state_admin: { label: "State Administrator", desc: "Full platform authority across departments" },
  department_admin: { label: "Department Admin", desc: "Manage department datasets & users" },
  data_owner: { label: "Data Owner", desc: "Publish & maintain your department's datasets" },
  nodal_officer: { label: "Nodal Officer", desc: "First-line dataset reviewer" },
  data_steward: { label: "Data Steward", desc: "Metadata, quality and lineage stewardship" },
  compliance_officer: { label: "Compliance Officer", desc: "Verify DPDP, IT Act, CERT-In compliance" },
  security_officer: { label: "Security Officer", desc: "Security review & PII assessment" },
  researcher: { label: "Researcher / Academia", desc: "Discover & request research datasets" },
  startup: { label: "Startup", desc: "Access AI-ready datasets for products" },
  industry: { label: "Industry", desc: "Enterprise-grade dataset consumption" },
  citizen: { label: "Citizen", desc: "Explore open government data" },
};

export function fmt(n) {
  if (n == null) return "—";
  if (n >= 1e9) return (n / 1e9).toFixed(1) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toLocaleString();
}

export function relTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 86400 * 30) return `${Math.floor(diff / 86400)}d ago`;
  return d.toLocaleDateString();
}
