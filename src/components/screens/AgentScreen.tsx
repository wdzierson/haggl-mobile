"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useApp } from "@/lib/store";
import { HagglMark } from "@/components/Logo";
import { cn } from "@/lib/utils";
import {
  Send, TrendingDown, Building2, AlertCircle,
  CheckCircle2, Clock, ChevronRight, BarChart3,
  MessageSquare, Zap,
} from "lucide-react";

// ─── Rich card components embedded in chat ────────────────────────────────────

function OfferCard({ dealerName, price, type, daysOnLot, savings, expires }: {
  dealerName: string; price: number; type: "written" | "verbal";
  daysOnLot: number; savings: number; expires?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-background overflow-hidden mt-2">
      <div className="px-3 py-2.5 flex items-start justify-between">
        <div>
          <p className="font-semibold text-[13px]">{dealerName}</p>
          <p className="text-[11px] text-muted-foreground">{daysOnLot}d on lot · {type === "written" ? "Written offer" : "Verbal only"}</p>
        </div>
        <div className="text-right">
          <p className="font-semibold text-[16px]">${price.toLocaleString()}</p>
          <p className="text-[11px] text-green font-medium">${savings.toLocaleString()} below avg</p>
        </div>
      </div>
      {expires && (
        <div className="px-3 py-2 bg-amber-subtle border-t border-border flex items-center gap-1.5">
          <Clock size={11} className="text-amber-h" />
          <p className="text-[11px] text-amber-h font-medium">Expires {expires}</p>
        </div>
      )}
      <div className="px-3 py-2.5 border-t border-border flex gap-2">
        <button className="flex-1 text-[12px] font-medium py-1.5 rounded-md border border-border text-foreground active:bg-muted">Counter</button>
        <button className="flex-1 text-[12px] font-semibold py-1.5 rounded-md bg-primary text-primary-foreground active:opacity-80">Accept</button>
      </div>
    </div>
  );
}

function DealerStatusCard({ dealers }: { dealers: ReturnType<typeof useApp>["dealers"] }) {
  const sorted = [...dealers].sort((a, b) => {
    const order = { offered: 0, deflecting: 1, no_reply: 2, waiting: 3, active: 4 };
    return (order[a.status] ?? 9) - (order[b.status] ?? 9);
  });
  return (
    <div className="rounded-lg border border-border bg-background overflow-hidden mt-2 divide-y divide-border">
      {sorted.map((d) => (
        <div key={d.id} className="flex items-center justify-between px-3 py-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0",
              d.status === "offered" ? "bg-haggl-green" :
              d.status === "deflecting" ? "bg-haggl-amber" : "bg-border"
            )} />
            <p className="text-[13px] font-medium truncate">{d.name}</p>
          </div>
          <div className="flex-shrink-0 text-right ml-2">
            {d.offerPrice
              ? <p className="text-[13px] font-semibold">${d.offerPrice.toLocaleString()}</p>
              : <p className={cn("text-[12px] font-medium", d.status === "deflecting" ? "text-amber-h" : "text-muted-foreground")}>
                  {d.status === "deflecting" ? "Deflecting" : d.status === "no_reply" ? "No reply" : "Waiting"}
                </p>
            }
          </div>
        </div>
      ))}
    </div>
  );
}

function MarketSnapshotCard() {
  return (
    <div className="rounded-lg border border-border bg-background mt-2 p-3">
      <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2.5">Market snapshot</p>
      <div className="flex gap-4">
        {[
          { label: "Floor", value: "$64,800" },
          { label: "Avg",   value: "$69,340" },
          { label: "MSRP",  value: "$72,100" },
        ].map((s) => (
          <div key={s.label}>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{s.label}</p>
            <p className="text-[15px] font-semibold mt-0.5">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 pt-3 border-t border-border">
        <p className="text-[12px] text-green font-medium flex items-center gap-1">
          <TrendingDown size={12} /> Your best offer is in the top 18% of deals
        </p>
      </div>
    </div>
  );
}

// ─── Message types ────────────────────────────────────────────────────────────

type RichCard = "offer_summary" | "dealer_status" | "market_snapshot";

type Message = {
  id: string;
  role: "agent" | "user";
  text: string;
  richCard?: RichCard;
  timestamp: string;
};

// ─── Canned responses ─────────────────────────────────────────────────────────

const QUICK_PROMPTS = [
  "What's the best offer so far?",
  "How are negotiations going?",
  "What's the market look like?",
  "Should I accept BMW of North Houston?",
  "What's Park Place doing?",
];

const RESPONSES: Record<string, { text: string; richCard?: RichCard }> = {
  "What's the best offer so far?": {
    text: "Your best offer is **$67,240 OTD** from BMW of North Houston — a written offer that expires Friday. That's $2,100 below the regional average and $260 below your target. It's a genuinely strong deal for this market.",
    richCard: "offer_summary",
  },
  "How are negotiations going?": {
    text: "You have 2 written or verbal offers in hand. 2 dealers are deflecting — I've handled both. 1 dealer hasn't replied in 72h and I've sent a follow-up. 1 is new. Here's the full picture:",
    richCard: "dealer_status",
  },
  "What's the market look like?": {
    text: "The market is working in your favor right now. There's a $1,500 dealer cash incentive running until March 31, and it's month-end so dealers are motivated to close. The 68-day lot age at BMW of North Houston is a real lever.",
    richCard: "market_snapshot",
  },
  "Should I accept BMW of North Houston?": {
    text: "Honestly? It's a strong deal. You're in the top 18% of transactions for this vehicle in Houston over the last 30 days. The main risk is that 2 dealers are still working — if Park Place or Momentum come in lower, you'd want that. But the offer expires Friday, so you have until then. My recommendation: counter at $66,500 OTD tonight. If they decline, accept.",
    richCard: undefined,
  },
  "What's Park Place doing?": {
    text: "Park Place asked you to come in before discussing price — a classic deflection tactic. I replied with clean deal framing: pre-approval confirmed, remote deal preferred, timeline is this week. They haven't responded yet. I'll follow up in 4 hours if there's nothing.",
    richCard: undefined,
  },
};

function getFallbackResponse(): { text: string; richCard?: RichCard } {
  return {
    text: "I'm on it. Let me pull that up... In the meantime, the most important thing right now is the BMW of North Houston offer expiring Friday. Do you want to counter or accept?",
  };
}

// ─── Opening update message ───────────────────────────────────────────────────

const OPENING_MESSAGES: Message[] = [
  {
    id: "0",
    role: "agent",
    text: "Good morning. Here's where things stand on your 2024 BMW X5 xDrive40i campaign:",
    timestamp: "Now",
  },
  {
    id: "1",
    role: "agent",
    text: "You have **2 offers** in hand. The best is $67,240 OTD from BMW of North Houston — written and expires Friday. That's $2,100 below regional avg.",
    richCard: "offer_summary",
    timestamp: "Now",
  },
  {
    id: "2",
    role: "agent",
    text: "2 dealers are still deflecting — I've handled both. 1 is silent at 72h — follow-up sent. I'll keep you posted. Anything you want to dig into?",
    timestamp: "Now",
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export function AgentScreen() {
  const { dealers, setActiveScreen } = useApp();
  const [messages, setMessages] = useState<Message[]>(OPENING_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Track visual viewport shrinkage caused by the software keyboard.
  // visualViewport.height shrinks when keyboard opens; the difference
  // is how far we need to push the composer up.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const onResize = () => {
      // layoutViewport height (window.innerHeight) stays constant on iOS/Android.
      // visualViewport.height is the portion actually visible above the keyboard.
      const offset = window.innerHeight - vv.height - vv.offsetTop;
      setKeyboardOffset(Math.max(0, offset));
    };

    vv.addEventListener("resize", onResize);
    vv.addEventListener("scroll", onResize);
    return () => {
      vv.removeEventListener("resize", onResize);
      vv.removeEventListener("scroll", onResize);
    };
  }, []);

  // Scroll to bottom on new messages or keyboard open
  useEffect(() => {
    // Small timeout lets the layout settle after keyboard animation
    const t = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
    return () => clearTimeout(t);
  }, [messages, isTyping, keyboardOffset]);

  const sendMessage = (text: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: "user", text, timestamp: "Now" };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const resp = RESPONSES[text] ?? getFallbackResponse();
      const agentMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "agent",
        text: resp.text,
        richCard: resp.richCard,
        timestamp: "Now",
      };
      setMessages((m) => [...m, agentMsg]);
      setIsTyping(false);
    }, 900 + Math.random() * 600);
  };

  const handleSend = () => { if (input.trim()) sendMessage(input.trim()); };

  // Render bold via simple markdown-like bold
  const renderText = (text: string) =>
    text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
      part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : part
    );

  return (
    <div
      className="flex flex-col bg-background overflow-hidden"
      style={{
        // Use the measured nav height CSS var (set by BottomNav on mount).
        // Fall back to 64px if it hasn't been measured yet.
        height: "calc(100dvh - var(--nav-height, 64px))",
        transform: `translateY(-${keyboardOffset}px)`,
        transition: keyboardOffset > 0 ? "transform 0.22s ease-out" : "transform 0.18s ease-in",
      }}
    >
      {/* Header */}
      <div className="px-4 pt-14 pb-3 flex items-center justify-between border-b border-border flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <HagglMark size={28} />
          <div>
            <p className="font-semibold text-[15px] leading-tight">Haggl Agent</p>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-haggl-green animate-pulse-dot" />
              <p className="text-[11px] text-muted-foreground">Active · BMW X5 campaign</p>
            </div>
          </div>
        </div>
        <button
          onClick={() => setActiveScreen("overview")}
          className="text-[12px] text-muted-foreground border border-border rounded-md px-2.5 py-1.5 flex items-center gap-1 active:bg-muted"
        >
          Overview <ChevronRight size={12} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 no-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[85%]", msg.role === "user" ? "items-end" : "items-start")}>
              {msg.role === "agent" && (
                <div className="flex items-start gap-2">
                  <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-primary-foreground font-black text-[11px]">H</span>
                  </div>
                  <div className="flex-1">
                    <div className="bg-muted rounded-lg rounded-tl-none px-3 py-2.5 text-[14px] leading-relaxed text-foreground">
                      {renderText(msg.text)}
                    </div>
                    {msg.richCard === "offer_summary" && (
                      <OfferCard
                        dealerName="BMW of North Houston"
                        price={67240}
                        type="written"
                        daysOnLot={68}
                        savings={2100}
                        expires="Fri Mar 28"
                      />
                    )}
                    {msg.richCard === "dealer_status" && <DealerStatusCard dealers={dealers} />}
                    {msg.richCard === "market_snapshot" && <MarketSnapshotCard />}
                  </div>
                </div>
              )}
              {msg.role === "user" && (
                <div className="bg-primary text-primary-foreground rounded-lg rounded-tr-none px-3 py-2.5 text-[14px]">
                  {msg.text}
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-start gap-2">
            <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
              <span className="text-primary-foreground font-black text-[11px]">H</span>
            </div>
            <div className="bg-muted rounded-lg rounded-tl-none px-3 py-2.5">
              <div className="flex gap-1 items-center h-4">
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/60 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 3 && (
        <div className="px-4 pb-2 flex gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => sendMessage(p)}
              className="flex-shrink-0 text-[12px] font-medium px-3 py-1.5 rounded-full border border-border bg-card text-foreground active:bg-muted whitespace-nowrap"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input bar — bottom padding drops to 8px when keyboard is visible */}
      <div
        className="px-4 pt-2 border-t border-border flex items-center gap-2 flex-shrink-0 bg-background"
        style={{ paddingBottom: keyboardOffset > 0 ? 8 : "max(8px, env(safe-area-inset-bottom))" }}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
          placeholder="Ask about your campaign..."
          enterKeyHint="send"
          autoComplete="off"
          autoCorrect="off"
          className="flex-1 text-[14px] bg-muted rounded-lg px-3.5 py-2.5 outline-none placeholder:text-muted-foreground border border-transparent focus:border-primary/30 transition-colors"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 active:opacity-80 flex-shrink-0 transition-opacity"
        >
          <Send size={15} />
        </button>
      </div>
    </div>
  );
}
