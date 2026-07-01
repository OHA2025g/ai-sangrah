import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Download, Sparkles, Lock, Globe, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { tierMeta, accessMeta, fmt } from "@/lib/meta";

const domainImg = {
  Agriculture: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&auto=format&fit=crop",
  Health: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&auto=format&fit=crop",
  Revenue: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&auto=format&fit=crop",
  Education: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop",
  Transport: "https://images.unsplash.com/photo-1494783367193-149034c05e8f?w=600&auto=format&fit=crop",
  Urban: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=600&auto=format&fit=crop",
  Energy: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600&auto=format&fit=crop",
  "Water Resources": "https://images.unsplash.com/photo-1502691876148-a84978e59af8?w=600&auto=format&fit=crop",
  Industries: "https://images.unsplash.com/photo-1494412651409-8963ce7935a7?w=600&auto=format&fit=crop",
  Tribal: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=600&auto=format&fit=crop",
};

export default function DatasetCard({ dataset, size = "md" }) {
  const t = tierMeta[dataset.ai_readiness?.tier || "not_ready"];
  const a = accessMeta[dataset.access_level || "restricted"];
  const img = dataset.thumbnail || domainImg[dataset.domain] || domainImg.Agriculture;
  const isOpen = dataset.access_level === "open";

  return (
    <motion.div whileHover={{ y: -3 }} transition={{ duration: 0.2 }} className="group">
      <Link
        to={`/datasets/${dataset.id}`}
        data-testid={`dataset-card-${dataset.id}`}
        className="block surface overflow-hidden surface-hover"
      >
        <div className={`relative overflow-hidden ${size === "sm" ? "h-28" : "h-36"}`}>
          <img
            src={img}
            alt={dataset.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/20 to-transparent" />
          <div className="absolute top-2 left-2 flex gap-1">
            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${t.cls} font-medium`}>
              <Sparkles size={8} className="inline mr-1" />{t.label}
            </span>
          </div>
          <div className="absolute top-2 right-2">
            <span className={`text-[10px] px-2 py-0.5 rounded-full border ${a.cls} font-medium bg-white/95`}>
              {isOpen ? <Globe size={9} className="inline mr-1" /> : <Lock size={9} className="inline mr-1" />}
              {a.label}
            </span>
          </div>
          <div className="absolute bottom-2 left-3 right-3 text-white">
            <div className="text-[10px] opacity-80 uppercase tracking-widest">{dataset.department_name?.replace(" Department", "")}</div>
          </div>
        </div>
        <div className="p-4">
          <div className="font-heading font-semibold text-slate-900 leading-tight line-clamp-1">{dataset.name}</div>
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{dataset.description}</p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1"><Star size={11} className="text-amber-500 fill-amber-500" /> {dataset.rating?.toFixed(1) ?? "4.6"}</span>
              <span className="inline-flex items-center gap-1"><Download size={11} /> {fmt(dataset.downloads)}</span>
              <span className="inline-flex items-center gap-1"><Eye size={11} /> {fmt(dataset.views)}</span>
            </div>
            <span className="text-[10px] font-mono-tab uppercase bg-slate-100 px-1.5 py-0.5 rounded">{dataset.format}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
