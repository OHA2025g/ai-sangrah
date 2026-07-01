import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function KpiCard({ label, value, delta, icon: Icon, sublabel, testId, gradient = false, accent = "indigo" }) {
  const positive = delta && delta > 0;
  const negative = delta && delta < 0;
  const Trend = positive ? TrendingUp : negative ? TrendingDown : Minus;
  const trendCls = positive ? "text-emerald-600 bg-emerald-50" : negative ? "text-rose-600 bg-rose-50" : "text-slate-500 bg-slate-100";

  const accentBg = {
    indigo: "bg-indigo-50 text-indigo-900",
    emerald: "bg-emerald-50 text-emerald-800",
    blue: "bg-blue-50 text-blue-800",
    amber: "bg-amber-50 text-amber-800",
    rose: "bg-rose-50 text-rose-800",
  }[accent] || "bg-indigo-50 text-indigo-900";

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="surface p-5 relative overflow-hidden"
      data-testid={testId}
    >
      {gradient && (
        <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-gradient-to-br from-indigo-500/10 to-blue-500/5 blur-2xl" />
      )}
      <div className="flex items-start justify-between relative">
        <div>
          <div className="text-xs font-medium text-slate-500 uppercase tracking-widest">{label}</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="kpi-value text-3xl md:text-4xl text-slate-900">{value}</span>
            {delta != null && (
              <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md font-medium ${trendCls}`}>
                <Trend size={10} /> {Math.abs(delta)}%
              </span>
            )}
          </div>
          {sublabel && <div className="text-xs text-slate-500 mt-1">{sublabel}</div>}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-lg grid place-items-center ${accentBg}`}>
            <Icon size={18} strokeWidth={1.7} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
