"use client";

import { useState } from "react";
import { useApp, Dealer } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";

type Filter = "all" | "offered" | "deflecting" | "no_reply" | "waiting";

const filters: { id: Filter; label: string }[] = [
  { id: "all",        label: "All" },
  { id: "offered",    label: "Offered" },
  { id: "deflecting", label: "Deflecting" },
  { id: "no_reply",   label: "No reply" },
  { id: "waiting",    label: "Waiting" },
];

function DealerCard({ dealer }: { dealer: Dealer }) {
  const [open, setOpen] = useState(false);

  const statusColor = {
    offered:    "bg-haggl-green",
    active:     "bg-foreground",
    deflecting: "bg-haggl-amber",
    no_reply:   "bg-border",
    waiting:    "bg-border",
  }[dealer.status] ?? "bg-border";

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <button className="w-full text-left px-4 pt-4 pb-3" onClick={() => setOpen((o) => !o)}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1 min-w-0 pr-3">
            <span className={cn("w-2 h-2 rounded-full flex-shrink-0 mt-1.5", statusColor)} />
            <div className="min-w-0">
              <p className="font-semibold text-[14px] truncate">{dealer.name}</p>
              <p className="text-[12px] text-muted-foreground mt-0.5">{dealer.distance} · {dealer.dealerType}</p>
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            {dealer.offerPrice
              ? <p className="font-semibold text-[15px]">${dealer.offerPrice.toLocaleString()}</p>
              : <p className="text-[12px] text-muted-foreground capitalize">{dealer.status.replace("_", " ")}</p>
            }
            {dealer.offerType && (
              <p className={cn("text-[11px]", dealer.offerType === "written" ? "text-green" : "text-amber-h")}>
                {dealer.offerType === "written" ? "Written" : "Verbal"}
              </p>
            )}
          </div>
        </div>

        {/* Lot age bar */}
        <div className="flex items-center gap-2 mt-3">
          <div className="flex-1 h-1 bg-muted rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full", dealer.daysOnLot > 60 ? "bg-haggl-green" : dealer.daysOnLot > 30 ? "bg-haggl-amber" : "bg-muted-foreground/40")}
              style={{ width: `${Math.min(100, (dealer.daysOnLot / 90) * 100)}%` }}
            />
          </div>
          <span className="text-[11px] text-muted-foreground">{dealer.daysOnLot}d on lot</span>
        </div>
      </button>

      {/* Expanded thread */}
      {open && (
        <div className="border-t border-border px-4 pb-4 pt-3 animate-fade-in">
          <div className="space-y-2 mb-3">
            {dealer.thread.map((t, i) => (
              <div key={i} className="flex gap-3 items-start">
                <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5", t.active ? "bg-foreground" : "bg-border")} />
                <div className="flex-1 flex items-start justify-between gap-2">
                  <p className={cn("text-[13px]", t.active ? "text-foreground" : "text-muted-foreground")}>{t.text}</p>
                  <span className="text-[11px] text-muted-foreground flex-shrink-0">{t.time}</span>
                </div>
              </div>
            ))}
          </div>

          <p className={cn(
            "text-[13px] rounded-xl px-3 py-2 mb-3",
            dealer.insightType === "positive" ? "bg-green-subtle text-green" :
            dealer.insightType === "warning"  ? "bg-amber-subtle text-amber-h" :
            "bg-muted text-muted-foreground"
          )}>
            {dealer.insight}
          </p>

          <div className="flex gap-2">
            <button className="flex-1 py-2.5 rounded-xl border border-border text-[13px] font-medium active:bg-muted">
              View thread
            </button>
            {dealer.status === "offered" && (
              <>
                <button className="flex-1 py-2.5 rounded-xl border border-border text-[13px] font-medium active:bg-muted">
                  {dealer.offerType === "written" ? "Counter" : "Request writing ↗"}
                </button>
                {dealer.offerType === "written" && (
                  <button className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-[13px] font-semibold active:opacity-80">
                    Accept
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <button onClick={() => setOpen((o) => !o)} className="w-full flex justify-center py-2 text-muted-foreground active:text-foreground">
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
    </div>
  );
}

export function DealersScreen() {
  const { dealers } = useApp();
  const [filter, setFilter] = useState<Filter>("all");

  const counts: Record<string, number> = {};
  for (const f of filters.slice(1)) {
    counts[f.id] = dealers.filter((d) => d.status === f.id).length;
  }

  const statusOrder: Record<string, number> = { offered: 0, deflecting: 1, no_reply: 2, waiting: 3, active: 4 };
  const filtered = (filter === "all" ? dealers : dealers.filter((d) => d.status === filter))
    .slice()
    .sort((a, b) => (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9));

  return (
    <div className="flex flex-col min-h-full">
      <div className="pt-14 px-5 pb-5">
        <h1 className="text-[22px] font-semibold tracking-tight mb-0.5">Dealers</h1>
        <p className="text-[13px] text-muted-foreground">
          {dealers.length} contacted · {dealers.filter(d => d.offerPrice).length} offered
        </p>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 px-5 pb-4 overflow-x-auto no-scrollbar">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              "flex-shrink-0 text-[13px] font-medium px-3.5 py-1.5 rounded-full border transition-all",
              filter === f.id ? "pill-active" : "text-muted-foreground border-border"
            )}
          >
            {f.label}{f.id !== "all" && counts[f.id] ? ` (${counts[f.id]})` : ""}
          </button>
        ))}
      </div>

      <div className="px-4 space-y-2 pb-32">
        {filtered.map((d, i) => (
          <div key={d.id} className="animate-slide-up" style={{ animationDelay: `${i * 0.04}s` }}>
            <DealerCard dealer={d} />
          </div>
        ))}
      </div>
    </div>
  );
}
