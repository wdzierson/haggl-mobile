"use client";

import { useState } from "react";
import { useApp, Dealer } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";

// ─── Constants ────────────────────────────────────────────────────────────────

const MSRP = 72100;
const REGIONAL_AVG = 69340;
const STATUS_ORDER: Record<string, number> = { offered: 0, deflecting: 1, no_reply: 2, waiting: 3, active: 4 };

// ─── Offers tab ───────────────────────────────────────────────────────────────

function OffersTab() {
  const { profile, dealers } = useApp();

  const withOffers = dealers
    .filter((d) => d.offerPrice !== null)
    .sort((a, b) => (a.offerPrice ?? 0) - (b.offerPrice ?? 0));

  const stillWorking = dealers
    .filter((d) => d.offerPrice === null)
    .sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9));

  return (
    <div className="space-y-3">
      {/* Target reference */}
      <div className="flex items-center justify-between px-1">
        <p className="text-[13px] text-muted-foreground">Your target</p>
        <p className="text-[13px] font-semibold">${profile.targetPrice.toLocaleString()} OTD</p>
      </div>

      {withOffers.map((dealer, idx) => {
        const isBest    = idx === 0;
        const diff      = profile.targetPrice - (dealer.offerPrice ?? 0);
        const avgDiff   = REGIONAL_AVG - (dealer.offerPrice ?? 0);
        const msrpDiff  = MSRP - (dealer.offerPrice ?? 0);
        const isWritten = dealer.offerType === "written";

        return (
          <div
            key={dealer.id}
            className={cn("rounded-lg border p-4 animate-slide-up", isBest ? "border-primary/25" : "border-border")}
            style={{ animationDelay: `${idx * 0.06}s` }}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0 pr-3">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-semibold text-[15px] truncate">{dealer.name}</span>
                  {isBest && (
                    <span className="text-[10px] font-semibold bg-primary text-primary-foreground px-2 py-0.5 rounded-full flex-shrink-0">
                      BEST
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", isWritten ? "bg-haggl-green" : "bg-haggl-amber")} />
                  <p className="text-[12px] text-muted-foreground">
                    {isWritten ? "Written offer" : "Verbal only"} · {dealer.daysOnLot}d on lot
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[22px] font-semibold tracking-tight">${dealer.offerPrice?.toLocaleString()}</p>
                <p className={cn("text-[12px] font-medium", diff > 0 ? "text-green" : "text-red-h")}>
                  {diff > 0 ? `$${diff.toLocaleString()} below target` : `$${Math.abs(diff).toLocaleString()} above target`}
                </p>
              </div>
            </div>

            {/* Savings */}
            <div className="flex gap-4 mb-3 pt-2.5 border-t border-border">
              {avgDiff > 0 && (
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">vs avg</p>
                  <p className="text-[13px] font-semibold text-green">−${avgDiff.toLocaleString()}</p>
                </div>
              )}
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">vs MSRP</p>
                <p className="text-[13px] font-semibold text-green">−${msrpDiff.toLocaleString()}</p>
              </div>
              {dealer.offerExpires && (
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Expires</p>
                  <p className="text-[13px] font-semibold text-amber-h">{dealer.offerExpires}</p>
                </div>
              )}
            </div>

            {!isWritten && (
              <p className="text-[12px] text-amber-h bg-amber-subtle rounded-md px-3 py-2 mb-3">
                Verbal only — doc fee unconfirmed (+$400–600 possible)
              </p>
            )}

            <div className="flex gap-2">
              <button className="flex-1 py-2.5 rounded-lg border border-border text-[13px] font-medium active:bg-muted">
                {isWritten ? "Counter" : "Get in writing ↗"}
              </button>
              {isWritten && (
                <button className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground text-[13px] font-semibold active:opacity-80">
                  Accept
                </button>
              )}
            </div>
          </div>
        );
      })}

      {/* Still working */}
      {stillWorking.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground px-1 mb-2 pt-1">
            Still working
          </p>
          <div className="rounded-lg border border-border divide-y divide-border">
            {stillWorking.map((d) => (
              <div key={d.id} className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0 pr-3">
                  <p className="text-[14px] font-medium truncate">{d.name}</p>
                  <p className="text-[12px] text-muted-foreground truncate">{d.thread[0]?.text ?? "Outreach sent"}</p>
                </div>
                <p className={cn("text-[12px] font-medium flex-shrink-0", d.status === "deflecting" ? "text-amber-h" : "text-muted-foreground")}>
                  {d.status === "deflecting" ? "Deflecting" : d.status === "no_reply" ? "No reply" : "Waiting"}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Dealers tab ──────────────────────────────────────────────────────────────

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

  const dotColor = {
    offered:    "bg-haggl-green",
    active:     "bg-primary",
    deflecting: "bg-haggl-amber",
    no_reply:   "bg-border",
    waiting:    "bg-border",
  }[dealer.status] ?? "bg-border";

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <button className="w-full text-left px-4 pt-4 pb-3" onClick={() => setOpen((o) => !o)}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1 min-w-0 pr-3">
            <span className={cn("w-2 h-2 rounded-full flex-shrink-0 mt-1.5", dotColor)} />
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
            "text-[13px] rounded-md px-3 py-2 mb-3",
            dealer.insightType === "positive" ? "bg-green-subtle text-green" :
            dealer.insightType === "warning"  ? "bg-amber-subtle text-amber-h" :
            "bg-muted text-muted-foreground"
          )}>
            {dealer.insight}
          </p>

          <div className="flex gap-2">
            <button className="flex-1 py-2.5 rounded-lg border border-border text-[13px] font-medium active:bg-muted">
              View thread
            </button>
            {dealer.status === "offered" && (
              <>
                <button className="flex-1 py-2.5 rounded-lg border border-border text-[13px] font-medium active:bg-muted">
                  {dealer.offerType === "written" ? "Counter" : "Request writing ↗"}
                </button>
                {dealer.offerType === "written" && (
                  <button className="flex-1 py-2.5 rounded-lg bg-primary text-primary-foreground text-[13px] font-semibold active:opacity-80">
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

function DealersTab() {
  const { dealers } = useApp();
  const [filter, setFilter] = useState<Filter>("all");

  const counts: Record<string, number> = {};
  for (const f of filters.slice(1)) {
    counts[f.id] = dealers.filter((d) => d.status === f.id).length;
  }

  const filtered = (filter === "all" ? dealers : dealers.filter((d) => d.status === filter))
    .slice()
    .sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9));

  return (
    <div className="space-y-3">
      {/* Filter pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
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

      {filtered.map((d, i) => (
        <div key={d.id} className="animate-slide-up" style={{ animationDelay: `${i * 0.04}s` }}>
          <DealerCard dealer={d} />
        </div>
      ))}
    </div>
  );
}

// ─── Combined screen ──────────────────────────────────────────────────────────

type Tab = "offers" | "dealers";

export function DealsScreen() {
  const { profile, dealers } = useApp();
  const [tab, setTab] = useState<Tab>("offers");

  const offerCount  = dealers.filter((d) => d.offerPrice !== null).length;
  const dealerCount = dealers.length;

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="pt-14 px-5 pb-4">
        <h1 className="text-[22px] font-semibold tracking-tight mb-0.5">Deals</h1>
        <p className="text-[13px] text-muted-foreground">
          {offerCount} offer{offerCount !== 1 ? "s" : ""} · {dealerCount} dealers contacted
        </p>
      </div>

      {/* Segmented toggle */}
      <div className="px-5 pb-4">
        <div className="flex rounded-lg border border-border bg-muted p-0.5 gap-0.5">
          <button
            onClick={() => setTab("offers")}
            className={cn(
              "flex-1 py-2 text-[13px] font-medium rounded-md transition-all",
              tab === "offers"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            )}
          >
            Offers ({offerCount})
          </button>
          <button
            onClick={() => setTab("dealers")}
            className={cn(
              "flex-1 py-2 text-[13px] font-medium rounded-md transition-all",
              tab === "dealers"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground"
            )}
          >
            Dealers ({dealerCount})
          </button>
        </div>
      </div>

      {/* Tab content */}
      <div className="px-4 pb-8">
        {tab === "offers"  && <OffersTab />}
        {tab === "dealers" && <DealersTab />}
      </div>
    </div>
  );
}
