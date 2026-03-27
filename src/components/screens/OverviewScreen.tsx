"use client";

import { useApp } from "@/lib/store";
import { HagglMark } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { AlertCircle, ChevronRight, ArrowUpRight, Settings2, TrendingDown } from "lucide-react";

const MSRP = 72100;
const REGIONAL_AVG = 69340;

function sortDealers(dealers: ReturnType<typeof useApp>["dealers"]) {
  const order = { offered: 0, deflecting: 1, no_reply: 2, waiting: 3, active: 4 };
  return [...dealers].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
}

export function OverviewScreen() {
  const { profile, dealers, setActiveScreen } = useApp();

  const withOffers  = dealers.filter((d) => d.offerPrice !== null).sort((a, b) => (a.offerPrice ?? 0) - (b.offerPrice ?? 0));
  const bestOffer   = withOffers[0];
  const needsAction = dealers.filter((d) => d.status === "offered" && d.offerExpires);
  const sorted      = sortDealers(dealers);

  const savingsVsAvg  = bestOffer?.offerPrice ? REGIONAL_AVG - bestOffer.offerPrice : null;
  const savingsVsMsrp = bestOffer?.offerPrice ? MSRP - bestOffer.offerPrice : null;

  return (
    <div className="flex flex-col min-h-full bg-background">
      {/* Header */}
      <div className="px-5 pt-14 pb-5 flex items-center justify-between">
        <HagglMark size={32} />
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-haggl-green animate-pulse-dot" />
            <span className="text-[13px] text-muted-foreground font-medium">Active</span>
          </div>
          <button onClick={() => setActiveScreen("settings")} className="text-muted-foreground active:text-foreground p-1">
            <Settings2 size={18} />
          </button>
        </div>
      </div>

      <div className="px-5 space-y-6 pb-32">
        {/* Campaign heading */}
        <div className="animate-slide-up">
          <p className="text-[13px] text-muted-foreground mb-1">{profile.location}</p>
          <h1 className="text-[22px] font-semibold tracking-tight text-foreground leading-snug">{profile.targetCar}</h1>
          <p className="text-[14px] text-muted-foreground mt-0.5">
            Target <span className="text-foreground font-medium">${profile.targetPrice.toLocaleString()}</span> OTD
          </p>
        </div>

        {/* Decision needed */}
        {needsAction.length > 0 && (
          <div className="animate-slide-up delay-1">
            {needsAction.map((dealer) => (
              <button
                key={dealer.id}
                onClick={() => setActiveScreen("deals")}
                className="w-full text-left bg-primary text-primary-foreground rounded-lg p-4 flex items-start justify-between gap-3 active:opacity-90"
              >
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <AlertCircle size={13} className="opacity-70" />
                    <span className="text-[11px] font-semibold uppercase tracking-wider opacity-70">Decision needed</span>
                  </div>
                  <p className="font-semibold text-[15px] leading-snug">
                    ${dealer.offerPrice?.toLocaleString()} offer expires {dealer.offerExpires}
                  </p>
                  <p className="text-[13px] opacity-60 mt-1">{dealer.name}</p>
                </div>
                <ArrowUpRight size={18} className="opacity-50 flex-shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        )}

        {/* Best offer */}
        {bestOffer && (
          <button onClick={() => setActiveScreen("deals")} className="animate-slide-up delay-2 w-full text-left">
            <SectionLabel>Best offer</SectionLabel>
            <div className="mt-2 rounded-lg border border-border p-4 active:bg-muted/50">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[28px] font-semibold tracking-tight text-foreground leading-none">
                    ${bestOffer.offerPrice?.toLocaleString()}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={cn("w-1.5 h-1.5 rounded-full", bestOffer.offerType === "written" ? "bg-haggl-green" : "bg-haggl-amber")} />
                    <p className="text-[13px] text-muted-foreground">
                      {bestOffer.offerType === "written" ? "Written" : "Verbal"} · {bestOffer.name}
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-muted-foreground mt-1" />
              </div>

              {/* Savings row */}
              <div className="flex gap-4 mt-3 pt-3 border-t border-border">
                {savingsVsAvg !== null && savingsVsAvg > 0 && (
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">vs regional avg</p>
                    <p className="text-[14px] font-semibold text-green mt-0.5">−${savingsVsAvg.toLocaleString()}</p>
                  </div>
                )}
                {savingsVsMsrp !== null && savingsVsMsrp > 0 && (
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">vs MSRP</p>
                    <p className="text-[14px] font-semibold text-green mt-0.5">−${savingsVsMsrp.toLocaleString()}</p>
                  </div>
                )}
                {bestOffer.offerExpires && (
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Expires</p>
                    <p className="text-[14px] font-semibold text-amber-h mt-0.5">{bestOffer.offerExpires}</p>
                  </div>
                )}
              </div>
            </div>
          </button>
        )}

        {/* Dealer pipeline — sorted */}
        <div className="animate-slide-up delay-3">
          <button className="w-full text-left" onClick={() => setActiveScreen("deals")}>
            <div className="flex items-center justify-between mb-2">
              <SectionLabel>Negotiations</SectionLabel>
              <span className="text-[13px] text-muted-foreground flex items-center gap-0.5">
                {dealers.length} dealers <ChevronRight size={14} />
              </span>
            </div>
          </button>
          <div className="space-y-1.5">
            {sorted.map((dealer, idx) => (
              <button
                key={dealer.id}
                onClick={() => setActiveScreen("deals")}
                className="w-full text-left rounded-lg border border-border px-3.5 py-3 flex items-center justify-between gap-3 active:bg-muted/40 transition-colors animate-slide-up"
                style={{ animationDelay: `${0.12 + idx * 0.04}s` }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={cn("w-2 h-2 rounded-full flex-shrink-0",
                    dealer.status === "offered"    ? "bg-haggl-green" :
                    dealer.status === "deflecting" ? "bg-haggl-amber" : "bg-border"
                  )} />
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-foreground truncate">{dealer.name}</p>
                    <p className="text-[12px] text-muted-foreground">{dealerSubline(dealer)}</p>
                  </div>
                </div>
                <div className="flex-shrink-0 text-right">
                  {dealer.offerPrice
                    ? <p className="text-[14px] font-semibold">${dealer.offerPrice.toLocaleString()}</p>
                    : <StatusLabel status={dealer.status} />
                  }
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Market */}
        <button onClick={() => setActiveScreen("market")} className="animate-slide-up delay-4 w-full text-left">
          <div className="flex items-center justify-between mb-2">
            <SectionLabel>Market</SectionLabel>
            <span className="text-[13px] text-muted-foreground flex items-center gap-0.5">Details <ChevronRight size={14} /></span>
          </div>
          <div className="rounded-lg border border-border p-4 flex items-center justify-between active:bg-muted/50">
            <div className="flex gap-6">
              {[
                { label: "Floor", value: "$64,800" },
                { label: "Avg",   value: "$69,340" },
                { label: "MSRP",  value: "$72,100" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-0.5">{s.label}</p>
                  <p className="text-[16px] font-semibold">{s.value}</p>
                </div>
              ))}
            </div>
            <ChevronRight size={18} className="text-muted-foreground" />
          </div>
        </button>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{children}</p>;
}

function dealerSubline(dealer: ReturnType<typeof useApp>["dealers"][number]) {
  if (dealer.status === "offered")    return dealer.offerType === "written" ? "Written offer" : "Verbal — get it in writing";
  if (dealer.status === "deflecting") return dealer.thread[0]?.text ?? "Deflecting";
  if (dealer.status === "no_reply")   return "No reply · follow-up sent";
  return "Outreach sent";
}

function StatusLabel({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    deflecting: { label: "Deflecting", cls: "text-amber-h" },
    no_reply:   { label: "No reply",   cls: "text-muted-foreground" },
    waiting:    { label: "Waiting",    cls: "text-muted-foreground" },
    active:     { label: "Active",     cls: "text-foreground" },
  };
  const { label, cls } = map[status] ?? { label: status, cls: "text-muted-foreground" };
  return <p className={cn("text-[12px] font-medium", cls)}>{label}</p>;
}
