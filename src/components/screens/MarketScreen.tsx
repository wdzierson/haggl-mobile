"use client";

import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

const bands = [
  { range: "$64–66k", avg: "$65,200", sales: 4,  max: 14, isYou: false },
  { range: "$66–68k", avg: "$67,100", sales: 11, max: 14, isYou: true  },
  { range: "$68–70k", avg: "$69,200", sales: 14, max: 14, isYou: false },
  { range: "$70–72k", avg: "$70,800", sales: 8,  max: 14, isYou: false },
  { range: "$72k+",   avg: "$72,100", sales: 3,  max: 14, isYou: false },
];

const drivers = [
  { icon: "💰", title: "Incentive window ends Mar 31", body: "$1,500 dealer cash on 2024 X5 units through month-end. Dealers can absorb more discount than usual." },
  { icon: "📅", title: "Month-end pressure", body: "6 days left in March. Volume-target dealers are more motivated to close this week." },
  { icon: "🚘", title: "2025 X5 inventory arriving", body: "As new units arrive, 2024 cars become harder to sell. 60+ day units are being discounted more aggressively." },
];

export function MarketScreen() {
  const { profile } = useApp();

  return (
    <div className="flex flex-col min-h-full">
      <div className="pt-14 px-5 pb-5">
        <h1 className="text-[22px] font-semibold tracking-tight mb-0.5">Market</h1>
        <p className="text-[13px] text-muted-foreground">Houston metro · updated today</p>
      </div>

      <div className="px-4 space-y-4 pb-32">
        {/* Strong deal banner */}
        <div className="rounded-2xl border border-border bg-green-subtle px-4 py-3.5 flex items-start gap-3 animate-slide-up">
          <CheckCircle2 size={18} className="text-green flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-[14px] text-foreground">Your best offer is a strong deal</p>
            <p className="text-[13px] text-muted-foreground mt-0.5">
              $67,240 is in the top 18% of transactions in the last 30 days. Regional avg is $69,340.
            </p>
          </div>
        </div>

        {/* Key numbers */}
        <div className="grid grid-cols-3 gap-2 animate-slide-up delay-1">
          {[
            { label: "Floor", value: "$64,800", sub: "Lowest 30d" },
            { label: "Avg",   value: "$69,340", sub: "Actual sales" },
            { label: "MSRP",  value: "$72,100", sub: "Sticker" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-border p-3 text-center">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">{s.label}</p>
              <p className="font-semibold text-[15px]">{s.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>

        {/* Transaction bands */}
        <div className="rounded-2xl border border-border p-4 animate-slide-up delay-2">
          <p className="font-semibold text-[14px] mb-0.5">What this vehicle is selling for</p>
          <p className="text-[12px] text-muted-foreground mb-4">Houston metro · last 30 days</p>
          <div className="space-y-2">
            {bands.map((b) => (
              <div key={b.range} className="flex items-center gap-2">
                <span className="text-[12px] text-muted-foreground w-14 flex-shrink-0">{b.range}</span>
                <div className="flex-1">
                  <div
                    className={cn(
                      "h-7 rounded-lg flex items-center px-2.5",
                      b.isYou ? "bg-primary" : "bg-muted"
                    )}
                    style={{ width: `${Math.max(18, (b.sales / b.max) * 100)}%` }}
                  >
                    <span className={cn("text-[11px] font-medium truncate", b.isYou ? "text-primary-foreground" : "text-foreground")}>
                      {b.avg}{b.isYou ? " ← you" : ""}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-muted-foreground w-8 text-right">{b.sales}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Inventory snapshot */}
        <div className="rounded-2xl border border-border p-4 animate-slide-up delay-3">
          <p className="font-semibold text-[14px] mb-3">Inventory</p>
          {[
            { label: "Units within 75 mi",  value: "14" },
            { label: "Exact trim match",     value: "6" },
            { label: "Avg days on lot",      value: "52 days", hi: "amber" },
            { label: "Units 60+ days",       value: "4",       hi: "amber" },
            { label: "Scarcity",             value: "Moderate" },
          ].map((r) => (
            <div key={r.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <span className="text-[13px] text-muted-foreground">{r.label}</span>
              <span className={cn("text-[13px] font-medium", r.hi === "amber" ? "text-amber-h" : "text-foreground")}>
                {r.value}
              </span>
            </div>
          ))}
        </div>

        {/* Drivers */}
        <div className="animate-slide-up delay-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground px-1 mb-2">
            What's driving prices
          </p>
          <div className="space-y-2">
            {drivers.map((d, i) => (
              <div key={i} className="rounded-2xl border border-border p-4 flex gap-3">
                <span className="text-[16px] flex-shrink-0">{d.icon}</span>
                <div>
                  <p className="font-semibold text-[13px] mb-0.5">{d.title}</p>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">{d.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
