import React, { useEffect, useRef, useState } from "react";
import { Bot, Send, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";

const seedSuggestions = [
  "Recommend AI-ready datasets for agriculture",
  "Explain DPDP Act compliance for datasets",
  "Generate metadata for a soil health dataset",
  "How is AI readiness score calculated?",
];

export default function CopilotDrawer({ open, onClose, initialContext }) {
  const [sessionId] = useState(() => `copilot-${Date.now()}`);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm AI Sangrah Copilot. Ask me anything about Gujarat's datasets, metadata, compliance, or AI readiness." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef();

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = async (text) => {
    if (!text.trim() || busy) return;
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");
    setBusy(true);
    try {
      const { data } = await api.post("/copilot/chat", {
        session_id: sessionId,
        message: text,
        context: initialContext || null,
      });
      setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: "Copilot is unavailable right now." }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose?.()}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col bg-white">
        <SheetHeader className="p-4 border-b border-slate-200 bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-800 text-white">
          <SheetTitle className="text-white flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white/15 grid place-items-center">
              <Bot size={16} />
            </div>
            AI Sangrah Copilot
            <span className="ml-2 text-[10px] font-mono-tab bg-white/15 px-2 py-0.5 rounded">Mistral</span>
          </SheetTitle>
          <p className="text-xs text-indigo-200 pt-1">Your intelligent assistant for Gujarat's dataset repository.</p>
        </SheetHeader>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50" data-testid="copilot-messages">
          <AnimatePresence>
            {messages.map((m, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "user"
                    ? "bg-indigo-900 text-white rounded-br-sm"
                    : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
                }`}>
                  {m.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {busy && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Sparkles size={12} className="animate-pulse text-indigo-600" /> Thinking…
            </div>
          )}
          {messages.length <= 1 && (
            <div className="pt-2 space-y-1">
              <div className="text-[11px] text-slate-400 uppercase tracking-widest">Try asking</div>
              {seedSuggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  data-testid="copilot-suggestion"
                  className="block w-full text-left text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); send(input); }}
          className="p-3 border-t border-slate-200 bg-white flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about a dataset, metadata, compliance…"
            data-testid="copilot-input"
            className="flex-1"
          />
          <Button
            type="submit"
            data-testid="copilot-send-btn"
            className="bg-indigo-900 hover:bg-indigo-800 text-white"
            disabled={busy || !input.trim()}
          >
            <Send size={14} />
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
