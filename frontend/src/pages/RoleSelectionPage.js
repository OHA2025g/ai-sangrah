import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Landmark, Building2, Package, Gavel, ShieldCheck, Shield,
  FlaskConical, Rocket, Factory, User, GraduationCap, ClipboardList,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { roleMeta } from "@/lib/meta";

const roleIconMap = {
  state_admin: Landmark,
  department_admin: Building2,
  data_owner: Package,
  nodal_officer: Gavel,
  data_steward: ClipboardList,
  compliance_officer: ShieldCheck,
  security_officer: Shield,
  researcher: FlaskConical,
  academia: GraduationCap,
  startup: Rocket,
  industry: Factory,
  citizen: User,
};

export default function RoleSelectionPage() {
  const { user, chooseRole } = useAuth();
  const nav = useNavigate();
  const pick = (r) => {
    chooseRole(r);
    nav("/dashboard");
  };

  const allowedRoles = Object.keys(roleMeta);
  // Suggest user's actual role first
  const primary = user?.role;
  const ordered = [primary, ...allowedRoles.filter((r) => r !== primary)];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="max-w-6xl w-full">
        <div className="text-center mb-10">
          <div className="text-[10px] tracking-[0.3em] uppercase text-slate-500">Step 2 of 2</div>
          <h1 className="font-heading text-4xl md:text-5xl font-semibold text-slate-900 mt-2">Select Your Role</h1>
          <p className="text-slate-500 mt-2 max-w-xl mx-auto">
            Choose how you want to experience AI Sangrah. Your role tailors the dashboard, permissions and workflows to your needs.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {ordered.map((rk, i) => {
            const meta = roleMeta[rk];
            if (!meta) return null;
            const Icon = roleIconMap[rk] || User;
            const isPrimary = rk === primary;
            return (
              <motion.button
                key={rk}
                onClick={() => pick(rk)}
                data-testid={`role-${rk}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                whileHover={{ y: -3 }}
                className={`surface p-5 text-left surface-hover relative overflow-hidden ${isPrimary ? "ring-2 ring-indigo-900 ring-offset-2" : ""}`}
              >
                {isPrimary && (
                  <span className="absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full bg-indigo-900 text-white uppercase tracking-widest">
                    Recommended
                  </span>
                )}
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-900 grid place-items-center mb-4">
                  <Icon size={22} strokeWidth={1.7} />
                </div>
                <div className="font-heading font-semibold text-slate-900">{meta.label}</div>
                <div className="text-xs text-slate-500 mt-1 leading-relaxed">{meta.desc}</div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
