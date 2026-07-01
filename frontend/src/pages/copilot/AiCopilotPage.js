import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Sparkles, Database, FileText, Wand2, Terminal, MessageSquare } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";

const capabilities = [
  { icon: Database, title: "Search datasets", desc: "Find datasets by intent, not keywords" },
  { icon: FileText, title: "Explain a dataset", desc: "Get a plain-English summary of any dataset" },
  { icon: Wand2, title: "Generate metadata", desc: "Auto-suggest tags, descriptions, domain" },
  { icon: Terminal, title: "Generate SQL / API", desc: "Turn questions into runnable SQL or API calls" },
  { icon: Sparkles, title: "AI readiness advice", desc: "Suggest improvements to reach Gold tier" },
  { icon: MessageSquare, title: "Compliance help", desc: "Answer DPDP, IT Act, CERT-In questions" },
];

const suggestions = [
  "Which AI-ready datasets are most relevant for a crop-yield model in Gujarat?",
  "Explain the difference between restricted and confidential access levels.",
  "Give me a SQL query to compute district-wise irrigation coverage.",
  "How do I make my dataset DPDP Act compliant?",
];

export default function AiCopilotPage() {
  const [sessionId] = useState(() => `copilot-page-${Date.now()}`);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Namaste! I'm AI Sangrah Copilot. Ask me about any dataset, metadata, compliance rules, AI readiness — or how to build with Gujarat's data." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const ref = useRef();

  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" }); }, [messages, busy]);

  const send = async (text) => {
    if (!text.trim() || busy) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setBusy(true);
    try {
      const { data } = await api.post("/copilot/chat", { session_id: sessionId, message: text });
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: "Copilot is unavailable right now." }]);
    } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader
        breadcrumbs={["Discover", "AI Copilot"]}
        title="AI Sangrah Copilot"
        subtitle="A conversational assistant that understands Gujarat's data landscape."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
        <div className="space-y-4">
          <div className="surface p-4 bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 text-white border-0">
            <div className="w-9 h-9 rounded-lg bg-white/15 grid place-items-center">
              <Bot size={18} />
            </div>
            <div className="mt-3">
              <div className="font-heading font-semibold">Powered by Mistral AI</div>
              <div className="text-xs text-indigo-200 mt-1">Government-grade responses trained on Gujarat's data policies and taxonomy.</div>
            </div>
          </div>
          <div className="surface p-4">
            <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Capabilities</div>
            <div className="space-y-2">
              {capabilities.map((c) => (
                <div key={c.title} className="flex items-start gap-2 text-sm">
                  <c.icon size={14} className="text-indigo-900 mt-0.5" />
                  <div>
                    <div className="font-medium text-slate-900">{c.title}</div>
                    <div className="text-[11px] text-slate-500">{c.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="surface flex flex-col overflow-hidden min-h-[600px]">
          <div className="p-4 border-b border-slate-100 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <div className="text-sm font-medium text-slate-900">Copilot online</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-widest ml-2">Mistral Large</div>
          </div>
          <div ref={ref} className="flex-1 overflow-y-auto p-6 space-y-3 bg-slate-50/60" data-testid="copilot-page-messages">
            <AnimatePresence>
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[80%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap rounded-2xl ${
                    m.role === "user"
                      ? "bg-indigo-900 text-white rounded-br-sm"
                      : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm"
                  }`}>{m.content}</div>
                </motion.div>
              ))}
            </AnimatePresence>
            {busy && <div className="text-xs text-indigo-700 flex items-center gap-1"><Sparkles size={12} className="animate-pulse" /> Thinking…</div>}
            {messages.length <= 1 && (
              <div className="pt-4">
                <div className="text-[10px] uppercase tracking-widest text-slate-400 mb-2">Try asking</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {suggestions.map((s) => (
                    <button key={s} onClick={() => send(s)} data-testid="copilot-page-suggestion"
                            className="text-left text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white hover:border-indigo-300 hover:bg-indigo-50 transition">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="p-3 border-t border-slate-100 bg-white flex gap-2">
            <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask AI Sangrah Copilot…" className="flex-1 h-11" data-testid="copilot-page-input" />
            <Button type="submit" disabled={busy || !input.trim()} className="bg-indigo-900 text-white h-11" data-testid="copilot-page-send">
              <Send size={14} className="mr-1" /> Send
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
