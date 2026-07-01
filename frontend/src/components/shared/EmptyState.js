import React from "react";

export default function EmptyState({ title, description, icon: Icon, action }) {
  return (
    <div className="surface p-12 text-center">
      {Icon && (
        <div className="w-14 h-14 rounded-full bg-slate-100 grid place-items-center mx-auto mb-4">
          <Icon size={22} className="text-slate-400" />
        </div>
      )}
      <div className="font-heading font-semibold text-slate-900">{title}</div>
      {description && <div className="text-sm text-slate-500 mt-1 max-w-md mx-auto">{description}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
