"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Send,
  Loader2,
  Sparkles,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Zap,
} from "lucide-react";
import { executeAction } from "@/lib/ai/action-executor";
import type { AIAction, AIResponse, ChatMessage, SectionContext } from "@/lib/ai/types";

// ── Quick Prompts ──

const QUICK_PROMPTS = [
  { label: "שפר כותרות", prompt: "שפר את הכותרות של כל הסקשנים — יותר שיווקי ומושך" },
  { label: "הוסף שאלות FAQ", prompt: "הוסף 3 שאלות נפוצות חדשות על ציפויי PPF" },
  { label: "סדר מומלץ", prompt: "מה הסדר המומלץ לסקשנים מבחינת המרה?" },
  { label: "רעיונות לתוכן", prompt: "תן לי רעיונות לשיפור התוכן של העמוד" },
];

// ── Confidence bar color ──

function confidenceColor(c: number): string {
  if (c >= 0.8) return "bg-green-500";
  if (c >= 0.5) return "bg-yellow-500";
  return "bg-red-400";
}

function confidenceLabel(c: number): string {
  if (c >= 0.8) return "בטוח";
  if (c >= 0.5) return "סביר";
  return "לא בטוח";
}

// ── Action Type Labels ──

const ACTION_TYPE_LABELS: Record<string, string> = {
  update_content: "עדכון תוכן",
  add_faq_items: "הוספת שאלות",
  add_section: "הוספת סקשן",
  reorder_sections: "שינוי סדר",
  toggle_visibility: "הצגה/הסתרה",
  update_variant: "שינוי וריאנט",
};

// ── Main Component ──

interface AIPanelProps {
  isOpen: boolean;
  onClose: () => void;
  sections: SectionContext[];
}

export function AIPanel({ isOpen, onClose, sections }: AIPanelProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [executingAction, setExecutingAction] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [isOpen]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || loading) return;

      const userMsg: ChatMessage = {
        role: "user",
        content: text.trim(),
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/admin/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text.trim(), sections }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({ error: "שגיאה לא ידועה" }));
          throw new Error(err.error ?? "שגיאה בשרת");
        }

        const data: AIResponse = await res.json();

        const assistantMsg: ChatMessage = {
          role: "assistant",
          content: data.message,
          actions: data.actions,
          timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (error) {
        const errMsg: ChatMessage = {
          role: "assistant",
          content: error instanceof Error ? error.message : "שגיאה בתקשורת עם ה-AI",
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, errMsg]);
      } finally {
        setLoading(false);
      }
    },
    [loading, sections]
  );

  const handleExecuteAction = useCallback(
    async (action: AIAction, msgIndex: number) => {
      const actionKey = `${msgIndex}-${action.type}-${JSON.stringify(action.payload)}`;
      setExecutingAction(actionKey);

      const result = await executeAction(action);

      // Update message to mark action as executed
      setMessages((prev) =>
        prev.map((msg, i) => {
          if (i !== msgIndex || !msg.actions) return msg;
          return {
            ...msg,
            actions: msg.actions.map((a) =>
              a === action
                ? { ...a, payload: { ...a.payload, _executed: true, _success: result.success, _message: result.message } }
                : a
            ),
          };
        })
      );

      setExecutingAction(null);

      if (result.success) {
        router.refresh();
      }
    },
    [router]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage(input);
      }
    },
    [input, sendMessage]
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 left-0 z-50 flex" dir="rtl">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative mr-auto w-full max-w-md bg-[#0d0d0d] border-r border-white/10 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-purple-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">עוזר AI</h3>
              <p className="text-[10px] text-white/30">ניהול עמוד הבית</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4 text-white/50" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <Sparkles className="w-10 h-10 text-purple-400/30 mx-auto mb-3" />
              <p className="text-sm text-white/40 mb-1">
                שלום! אני העוזר שלך לניהול עמוד הבית
              </p>
              <p className="text-xs text-white/25">
                אפשר לבקש ממני לעדכן תוכן, להוסיף שאלות, לשנות סדר ועוד
              </p>
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={msg.timestamp}
              className={`flex ${msg.role === "user" ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 ${
                  msg.role === "user"
                    ? "bg-brand-orange/20 text-white"
                    : "bg-white/[0.06] text-white/80"
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </p>

                {/* Action Cards */}
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {msg.actions.map((action, actionIdx) => {
                      const executed = action.payload._executed as boolean | undefined;
                      const success = action.payload._success as boolean | undefined;
                      const resultMsg = action.payload._message as string | undefined;
                      const actionKey = `${i}-${action.type}-${JSON.stringify(action.payload)}`;
                      const isExecuting = executingAction === actionKey;

                      return (
                        <div
                          key={actionIdx}
                          className={`rounded-lg border p-3 transition-colors ${
                            executed
                              ? success
                                ? "border-green-500/30 bg-green-500/5"
                                : "border-red-500/30 bg-red-500/5"
                              : "border-white/10 bg-white/[0.03] hover:border-white/20"
                          }`}
                        >
                          {/* Action header */}
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[10px] font-bold text-white/40 uppercase tracking-wider">
                              {ACTION_TYPE_LABELS[action.type] ?? action.type}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-white/30">
                                {confidenceLabel(action.confidence)}
                              </span>
                              <div className="w-12 h-1 rounded-full bg-white/10 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all ${confidenceColor(action.confidence)}`}
                                  style={{ width: `${action.confidence * 100}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Label */}
                          <p className="text-sm font-medium text-white mb-1">
                            {action.label}
                          </p>

                          {/* Explanation */}
                          <p className="text-xs text-white/40 mb-2">
                            {action.explanation}
                          </p>

                          {/* Action button or result */}
                          {executed ? (
                            <div className={`flex items-center gap-1.5 text-xs ${success ? "text-green-400" : "text-red-400"}`}>
                              {success ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <XCircle className="w-3.5 h-3.5" />
                              )}
                              {resultMsg}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleExecuteAction(action, i)}
                              disabled={isExecuting}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-purple-500/20 text-purple-300 rounded-lg hover:bg-purple-500/30 transition-colors disabled:opacity-50"
                            >
                              {isExecuting ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Zap className="w-3 h-3" />
                              )}
                              בצע
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-end">
              <div className="bg-white/[0.06] rounded-xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                  <span className="text-xs text-white/40">חושב...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        {messages.length === 0 && (
          <div className="px-4 pb-2">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp.label}
                  type="button"
                  onClick={() => sendMessage(qp.prompt)}
                  disabled={loading}
                  className="px-3 py-1.5 text-xs bg-white/5 border border-white/10 rounded-full text-white/50 hover:text-white hover:border-white/20 transition-colors disabled:opacity-50"
                >
                  {qp.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-3 border-t border-white/10 bg-white/[0.02]">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="תשאלו אותי משהו..."
              rows={1}
              className="flex-1 resize-none bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-purple-500/40 max-h-32"
              style={{ minHeight: "40px" }}
              dir="rtl"
            />
            <button
              type="button"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              className="shrink-0 w-10 h-10 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 flex items-center justify-center transition-colors disabled:opacity-30"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4 rotate-180" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
