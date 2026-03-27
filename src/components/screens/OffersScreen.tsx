"use client";

import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export function OffersScreen() {
  const { profile, dealers } = useApp();

  const MSRP = 72100;
  const withOffers = dealers
    .filter((d) => d.offerPrice !== null)
    .sort((a, b) => (a.offerPrice ?? 0) - (b.offerPrice ?? 0));

  const stillWorking = dealers.filter((d) => d.offerPrice === null);
  const regionalAvg = 69340;

  return (
    <div className="flex flex-col min-h-full">
      <div className="pt-14 px-5 pb-5">
        <h1 className="text-[22px] font-semibold tracking-tight mb-0.5">Offers</h1>
        <p className="text-[13px] text-muted-foreground">{profile.targetCar}</p>
      </div>

      <div className="px-4 space-y-3 pb-32">
        {/* Target reference */}
        <div className="flex items-center justify-between px-1 mb-1">
          <p className="text-[13px] text-muted-foreground">Your target</p>
          <p className="text-[13px] font-semibold">${profile.targetPrice.toLocaleString()} OTD</p>
        </div>

        {/* Offers */}
        {withOffers.map((dealer, idx) => {
          const isBest = idx === 0;
          const diff = profile.targetPrice - (dealer.offerPrice ?? 0);
          const avgDiff = regionalAvg - (dealer.offerPrice ?? 0);
          const isWritten = dealer.offerType === "written";

          return (
            <div
              key={dealer.id}
              className={cn(
                "rounded-2xl border p-4 animate-slide-up",
                isBest ? "border-foreground/20" : "border-border"
              )}
              style={{ animationDelay: `${idx * 0.06}s` }}
            >
              {/* Top row */}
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

              {/* Savings row */}
              <div className="flex gap-4 mb-3 pt-2.5 border-t border-border">
                {avgDiff > 0 && (
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">vs avg</p>
                    <p className="text-[13px] font-semibold text-green">−${avgDiff.toLocaleString()}</p>
                  </div>
                )}
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">vs MSRP</p>
                  <p className="text-[13px] font-semibold text-green">−${(MSRP - (dealer.offerPrice ?? 0)).toLocaleString()}</p>
                </div>
                {dealer.offerExpires && (
                  <div>
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Expires</p>
                    <p className="text-[13px] font-semibold text-amber-h">{dealer.offerExpires}</p>
                  </div>
                )}
              </div>

              {/* Warning for verbal */}
              {!isWritten && (
                <p className="text-[12px] text-amber-h bg-amber-subtle rounded-lg px-3 py-2 mb-3">
                  Verbal only — doc fee unconfirmed (+$400–600 possible)
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <button className="flex-1 py-2.5 rounded-xl border border-border text-[13px] font-medium active:bg-muted">
                  {isWritten ? "Counter" : "Get in writing ↗"}
                </button>
                {isWritten && (
                  <button className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground text-[13px] font-semibold active:opacity-80">
                    Accept
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Still working */}
        {stillWorking.length > 0 && (
          <div className="mt-2">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground px-1 mb-2">
              Still working
            </p>
            <div className="rounded-2xl border border-border divide-y divide-border">
              {stillWorking.map((d) => (
                <div key={d.id} className="flex items-center justify-between px-4 py-3">
                  <div>
                    <p className="text-[14px] font-medium">{d.name}</p>
                    <p className="text-[12px] text-muted-foreground">{d.thread[0]?.text ?? "Outreach sent"}</p>
                  </div>
                  <p className={cn(
                    "text-[12px] font-medium",
                    d.status === "deflecting" ? "text-amber-h" : "text-muted-foreground"
                  )}>
                    {d.status === "deflecting" ? "Deflecting" : d.status === "no_reply" ? "No reply" : "Waiting"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
