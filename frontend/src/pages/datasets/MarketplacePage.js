import React, { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { Link } from "react-router-dom";
import api from "@/lib/api";
import PageHeader from "@/components/shared/PageHeader";
import DatasetCard from "@/components/shared/DatasetCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

function Row({ title, subtitle, items, testId }) {
  const ref = useRef();
  if (!items || items.length === 0) return null;
  const scroll = (dir) => ref.current?.scrollBy({ left: dir * 480, behavior: "smooth" });
  return (
    <div className="mb-8" data-testid={testId}>
      <div className="flex items-end justify-between mb-3">
        <div>
          <h3 className="font-heading text-xl font-semibold text-slate-900">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" onClick={() => scroll(-1)} className="h-8 w-8">
            <ChevronLeft size={14} />
          </Button>
          <Button variant="outline" size="icon" onClick={() => scroll(1)} className="h-8 w-8">
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>
      <div ref={ref} className="flex gap-4 overflow-x-auto no-scrollbar snap-x pb-1">
        {items.map((d) => (
          <div key={d.id} className="min-w-[260px] max-w-[260px] snap-start">
            <DatasetCard dataset={d} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  const { data } = useQuery({ queryKey: ["marketplace"], queryFn: async () => (await api.get("/datasets/marketplace")).data });

  return (
    <div>
      <PageHeader
        breadcrumbs={["Discover", "Dataset Marketplace"]}
        title="Dataset Marketplace"
        subtitle="Explore trusted datasets curated across Gujarat's departments, universities, industries and startups."
        actions={
          <Button asChild variant="outline" data-testid="mp-advanced-search-btn">
            <Link to="/search"><Filter size={14} className="mr-2" /> Advanced Search</Link>
          </Button>
        }
      />

      <div className="surface p-4 mb-6">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Search datasets by name, keyword, department or domain..."
            className="pl-10 h-12"
            data-testid="mp-search-input"
            onKeyDown={(e) => { if (e.key === "Enter") window.location.href = `/search/results?q=${encodeURIComponent(e.target.value)}`; }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px]">
          {["Agriculture", "Health", "Revenue", "Education", "Transport", "Urban", "Energy", "Industries"].map((t) => (
            <Link
              key={t}
              to={`/search/results?domain=${t}`}
              className="px-2.5 py-1 rounded-full border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-900 text-slate-600"
            >
              {t}
            </Link>
          ))}
        </div>
      </div>

      <Row title="Featured" subtitle="Editorial picks endorsed by the state data authority" items={data?.featured} testId="mp-row-featured" />
      <Row title="AI Ready" subtitle="Datasets scoring Gold on AI readiness" items={data?.ai_ready} testId="mp-row-ai" />
      <Row title="Most Downloaded" subtitle="What Gujarat is downloading this week" items={data?.most_downloaded} testId="mp-row-downloads" />
      <Row title="Recently Updated" subtitle="Fresh releases across departments" items={data?.recent} testId="mp-row-recent" />
      <Row title="Government Priority" subtitle="Strategic priorities for the state" items={data?.gov_priority} testId="mp-row-priority" />
      <Row title="Recommended for you" subtitle="Personalised based on your recent activity" items={data?.recommended} testId="mp-row-recommended" />
    </div>
  );
}
