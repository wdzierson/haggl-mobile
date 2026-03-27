"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, PhoneCall, CheckSquare, MessageSquare } from "lucide-react";

type TabId = "all" | "action" | "updates";

type InboxItem = {
  id: string;
  type: "action" | "offer" | "update";
  tag: string;
  tagColor: "red" | "green" | "amber" | "muted";
  title: string;
  body: string;
  time: string;
  dealer: string;
  ctas: Array<{ label: string; variant: "primary" | "secondary" | "ghost" }>;
  icon: "alert" | "phone" | "offer" | "message";
};

const items: InboxItem[] = [
  {
    id: "1",
    type: "action",
    tag: "Decision needed",
    tagColor: "red",
    title: "Offer expires Fri Mar 28",
    body: "BMW of North Houston's written offer of $67,240 OTD expires in 3 days. Accept, counter, or keep waiting.",
    time: "2h ago",
    dealer: "BMW of North Houston",
    ctas: [
      { label: "Counter", variant: "secondary" },
      { label: "Accept", variant: "primary" },
    ],
    icon: "alert",
  },
  {
    id: "2",
    type: "action",
    tag: "Your attention",
    tagColor: "amber",
    title: "Sterling BMW left a voicemail",
    body: "Likely following up on their verbal offer. Haggl can reply on your behalf.",
    time: "4h ago",
    dealer: "Sterling BMW",
    ctas: [
      { label: "Hear voicemail", variant: "secondary" },
      { label: "Haggl replies", variant: "primary" },
    ],
    icon: "phone",
  },
  {
    id: "3",
    type: "offer",
    tag: "Offer confirmed",
    tagColor: "green",
    title: "Written offer — $67,240 OTD",
    body: "$2,100 below regional avg and $260 below your target. Tax, title, and doc fee included.",
    time: "Today 9:03am",
    dealer: "BMW of North Houston",
    ctas: [],
    icon: "offer",
  },
  {
    id: "4",
    type: "update",
    tag: "Update",
    tagColor: "muted",
    title: "Park Place deflection handled",
    body: "They asked you to come in. Haggl responded with remote-deal framing. No action needed.",
    time: "Today 8:41am",
    dealer: "Park Place BMW",
    ctas: [],
    icon: "message",
  },
  {
    id: "5",
    type: "update",
    tag: "Update",
    tagColor: "amber",
    title: "Verbal offer from Sterling BMW",
    body: "$68,100 OTD — doc fee unconfirmed. Haggl has requested a written OTD.",
    time: "Yesterday",
    dealer: "Sterling BMW",
    ctas: [],
    icon: "message",
  },
];

function ItemIcon({ type }: { type: InboxItem["icon"] }) {
  const base = "w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0";
  if (type === "alert")   return <div className={cn(base, "bg-red-subtle")}><AlertTriangle size={15} className="text-red-h" /></div>;
  if (type === "phone")   return <div className={cn(base, "bg-amber-subtle")}><PhoneCall size={15} className="text-amber-h" /></div>;
  if (type === "offer")   return <div className={cn(base, "bg-green-subtle")}><CheckSquare size={15} className="text-green" /></div>;
  return <div className={cn(base, "bg-muted")}><MessageSquare size={15} className="text-muted-foreground" /></div>;
}

const tagStyle: Record<InboxItem["tagColor"], string> = {
  red:   "text-red-h",
  green: "text-green",
  amber: "text-amber-h",
  muted: "text-muted-foreground",
};

export function InboxScreen() {
  const [activeTab, setActiveTab] = useState<TabId>("all");
  const actionCount = items.filter((i) => i.type === "action").length;

  const filtered = items.filter((item) => {
    if (activeTab === "all")    return true;
    if (activeTab === "action") return item.type === "action";
    if (activeTab === "updates") return item.type !== "action";
    return true;
  });

  return (
    <div className="flex flex-col min-h-full">
      <div className="pt-14 px-5 pb-5">
        <h1 className="text-[22px] font-semibold tracking-tight mb-0.5">Inbox</h1>
        <p className="text-[13px] text-muted-foreground">SMS active · +1 (832) 441‑0291</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 px-5 pb-4 no-scrollbar">
        {([
          { id: "all" as TabId,     label: "All" },
          { id: "action" as TabId,  label: `Needs action${actionCount ? ` (${actionCount})` : ""}` },
          { id: "updates" as TabId, label: "Updates" },
        ]).map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={cn(
              "text-[13px] font-medium px-3.5 py-1.5 rounded-full border transition-all",
              activeTab === t.id ? "pill-active" : "text-muted-foreground border-border"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Items */}
      <div className="px-4 space-y-2 pb-32">
        {filtered.map((item, idx) => {
          const isAction = item.type === "action";
          return (
            <div
              key={item.id}
              className={cn(
                "rounded-2xl border p-4 animate-slide-up",
                isAction ? "border-border" : "border-border bg-card"
              )}
              style={{ animationDelay: `${idx * 0.04}s` }}
            >
              <div className="flex items-start gap-3">
                <ItemIcon type={item.icon} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className={cn("text-[11px] font-semibold uppercase tracking-wide", tagStyle[item.tagColor])}>
                      {item.tag}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{item.time}</span>
                  </div>
                  <p className="font-semibold text-[14px] leading-snug mb-1">{item.title}</p>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">{item.body}</p>
                  <p className="text-[12px] text-muted-foreground mt-1.5">{item.dealer}</p>
                </div>
              </div>

              {item.ctas.length > 0 && (
                <div className="flex gap-2 mt-3">
                  {item.ctas.map((cta) => (
                    <button
                      key={cta.label}
                      className={cn(
                        "flex-1 text-[13px] font-medium py-2.5 rounded-xl border transition-all active:scale-[0.98]",
                        cta.variant === "primary"   && "bg-primary text-primary-foreground border-primary",
                        cta.variant === "secondary" && "bg-background text-foreground border-border",
                        cta.variant === "ghost"     && "text-muted-foreground border-transparent"
                      )}
                    >
                      {cta.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
