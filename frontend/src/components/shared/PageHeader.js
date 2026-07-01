import React from "react";

export default function PageHeader({ title, subtitle, actions, breadcrumbs, testId }) {
  return (
    <div className="mb-6" data-testid={testId}>
      {breadcrumbs && (
        <div className="text-xs text-slate-500 mb-2 flex items-center gap-1.5">
          {breadcrumbs.map((b, i) => (
            <React.Fragment key={i}>
              <span className={i === breadcrumbs.length - 1 ? "text-slate-800" : ""}>{b}</span>
              {i < breadcrumbs.length - 1 && <span className="text-slate-300">/</span>}
            </React.Fragment>
          ))}
        </div>
      )}
      <div className="flex items-start justify-between gap-6 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-semibold text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500 max-w-2xl">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}
