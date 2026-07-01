import React, { useState } from "react";
import { Outlet, useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Store, Search as SearchIcon, GitCompare, Upload,
  Inbox, ShieldCheck, GitBranch, FileText, Scroll, Package, Download,
  Terminal, KeyRound, Users, Building2, Database, Settings, Bot, Sparkles,
  Bell, ChevronRight, LogOut, Menu, X
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";
import { roleMeta } from "@/lib/meta";
import CopilotDrawer from "@/components/copilot/CopilotDrawer";

const NAV = [
  { section: "Discover", items: [
    { to: "/dashboard", label: "Executive Dashboard", icon: LayoutDashboard },
    { to: "/marketplace", label: "Dataset Marketplace", icon: Store },
    { to: "/search", label: "Advanced Search", icon: SearchIcon },
    { to: "/datasets/compare", label: "Compare Datasets", icon: GitCompare },
  ]},
  { section: "Contribute", items: [
    { to: "/onboarding", label: "Dataset Onboarding", icon: Upload },
    { to: "/my/datasets", label: "My Datasets", icon: Package },
    { to: "/approvals", label: "Approval Inbox", icon: Inbox },
  ]},
  { section: "Govern", items: [
    { to: "/governance/metadata", label: "Metadata Repository", icon: FileText },
    { to: "/governance/lineage", label: "Data Lineage", icon: GitBranch },
    { to: "/governance/compliance", label: "Compliance", icon: ShieldCheck },
    { to: "/governance/audit", label: "Audit Logs", icon: Scroll },
  ]},
  { section: "Consume", items: [
    { to: "/my/downloads", label: "Downloads", icon: Download },
    { to: "/my/api", label: "API Explorer", icon: Terminal },
    { to: "/my/access", label: "Access Requests", icon: KeyRound },
  ]},
  { section: "Analytics", items: [
    { to: "/dashboards/department", label: "Department Dashboard", icon: LayoutDashboard },
    { to: "/dashboards/usage", label: "Usage Analytics", icon: LayoutDashboard },
    { to: "/dashboards/ai-readiness", label: "AI Readiness", icon: Sparkles },
  ]},
  { section: "Administer", items: [
    { to: "/admin/users", label: "Users & Roles", icon: Users },
    { to: "/admin/departments", label: "Departments", icon: Building2 },
    { to: "/admin/master-data", label: "Master Data", icon: Database },
    { to: "/admin/settings", label: "Platform Settings", icon: Settings },
  ]},
];

function Sidebar({ collapsed, onToggle }) {
  const loc = useLocation();
  return (
    <aside
      data-testid="app-sidebar"
      className={`fixed left-0 top-0 z-30 h-screen bg-white border-r border-slate-200 flex flex-col transition-all ${collapsed ? "w-16" : "w-64"}`}
    >
      <div className="flex items-center gap-2 px-4 py-4 border-b border-slate-100">
        <div className="w-9 h-9 rounded-lg bg-indigo-900 text-white grid place-items-center font-heading font-bold">
          AS
        </div>
        {!collapsed && (
          <div>
            <div className="font-heading font-semibold text-slate-900 leading-tight">AI Sangrah</div>
            <div className="text-[10px] text-slate-500 tracking-widest uppercase">Gujarat State</div>
          </div>
        )}
        <button
          onClick={onToggle}
          data-testid="sidebar-toggle-btn"
          className="ml-auto text-slate-400 hover:text-slate-800"
        >
          {collapsed ? <Menu size={18} /> : <X size={18} />}
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto no-scrollbar py-3">
        {NAV.map((sec) => (
          <div key={sec.section} className="px-2 mb-2">
            {!collapsed && (
              <div className="px-3 pt-3 pb-1 text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                {sec.section}
              </div>
            )}
            {sec.items.map((it) => {
              const Icon = it.icon;
              const active = loc.pathname === it.to || loc.pathname.startsWith(it.to + "/");
              return (
                <Link
                  key={it.to}
                  to={it.to}
                  data-testid={`nav-${it.to.replace(/\W/g, "-")}`}
                  className={`flex items-center gap-3 px-3 py-2 mx-1 rounded-lg text-sm transition ${active
                    ? "bg-indigo-50 text-indigo-900 font-medium"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                >
                  <Icon size={17} strokeWidth={1.7} />
                  {!collapsed && <span className="truncate">{it.label}</span>}
                  {!collapsed && active && <ChevronRight size={14} className="ml-auto text-indigo-500" />}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="border-t border-slate-100 p-2">
        <Link
          to="/copilot"
          data-testid="nav-copilot"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm bg-gradient-to-r from-indigo-900 to-indigo-700 text-white hover:opacity-95"
        >
          <Bot size={17} />
          {!collapsed && <span>AI Copilot</span>}
          {!collapsed && <Sparkles size={12} className="ml-auto" />}
        </Link>
      </div>
    </aside>
  );
}

function TopBar({ collapsed }) {
  const { user, role, logout } = useAuth();
  const [copilotOpen, setCopilotOpen] = useState(false);
  return (
    <>
      <header
        data-testid="topbar"
        className={`fixed top-0 right-0 z-20 h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md flex items-center px-6 gap-4 transition-all ${collapsed ? "left-16" : "left-64"}`}
      >
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span className="hidden md:inline">Government of Gujarat</span>
          <span className="hidden md:inline text-slate-300">•</span>
          <span className="hidden md:inline">Department of Science & Technology</span>
        </div>
        <div className="flex-1" />

        <button
          onClick={() => setCopilotOpen(true)}
          data-testid="topbar-copilot-btn"
          className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm bg-indigo-50 text-indigo-900 border border-indigo-100 hover:bg-indigo-100 transition"
        >
          <Sparkles size={14} /> Ask Copilot
        </button>

        <button className="relative text-slate-500 hover:text-slate-900" data-testid="topbar-notifications-btn">
          <Bell size={18} />
          <span className="absolute -top-1 -right-1 w-4 h-4 grid place-items-center rounded-full bg-rose-500 text-white text-[9px]">3</span>
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 group" data-testid="topbar-user-menu">
              <Avatar className="h-8 w-8 border border-slate-200">
                <AvatarFallback className="bg-indigo-900 text-white text-xs">
                  {(user?.full_name || "U").split(" ").map((s) => s[0]).slice(0, 2).join("")}
                </AvatarFallback>
              </Avatar>
              <div className="text-left hidden md:block">
                <div className="text-xs font-medium text-slate-900 leading-tight">{user?.full_name}</div>
                <div className="text-[10px] text-slate-500">{roleMeta[role]?.label || role}</div>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/role-select" data-testid="menu-switch-role">Switch Role</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/admin/settings">Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => { logout(); window.location.href = "/logout"; }}
              data-testid="menu-logout"
              className="text-rose-600 focus:text-rose-700"
            >
              <LogOut size={14} className="mr-2" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <CopilotDrawer open={copilotOpen} onClose={() => setCopilotOpen(false)} />
    </>
  );
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <TopBar collapsed={collapsed} />
      <main
        className={`pt-16 min-h-screen transition-all ${collapsed ? "pl-16" : "pl-64"}`}
        data-testid="app-main"
      >
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="p-6 md:p-8 max-w-[1600px] mx-auto"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
