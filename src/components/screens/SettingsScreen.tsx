"use client";

import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { ChevronRight, Zap, Shield, Bell, Target, HelpCircle } from "lucide-react";

export function SettingsScreen() {
  const { profile, setProfile, setActiveScreen } = useApp();

  const styleLabels = { aggressive: "🦈 Aggressive", balanced: "⚖️ Balanced", hands_off: "🤝 Collaborative" } as const;
  const timelineLabels = { this_week: "This week", this_month: "This month", "1_3_months": "1–3 months", just_browsing: "Just browsing" } as const;

  return (
    <div className="flex flex-col min-h-full">
      <div className="pt-14 px-5 pb-5">
        <h1 className="text-[22px] font-semibold tracking-tight">Settings</h1>
      </div>

      <div className="px-4 space-y-5 pb-32">
        <Section title="Campaign">
          <Row label="Vehicle"    value={profile.targetCar} />
          <Row label="Target"     value={`$${profile.targetPrice.toLocaleString()} OTD`} />
          <Row label="Timeline"   value={profile.timeline ? timelineLabels[profile.timeline] : "—"} />
          <Row label="Style"      value={profile.negotiationStyle ? styleLabels[profile.negotiationStyle] : "—"} />
          <Row label="Location"   value={profile.location} />
        </Section>

        <Section title="Agent">
          <Row label="Auto follow-up"        value="On" />
          <Row label="Handle deflections"    value="On" />
          <Row label="Request written offers" value="On" />
          <Row label="Max dealers"           value="10" />
        </Section>

        <Section title="Notifications">
          <Row label="Offer received" value="Push + SMS" />
          <Row label="Offer expiring" value="Push" />
          <Row label="Agent updates"  value="In-app" />
        </Section>

        <Section title="Account">
          <Row label="Plan"    value="Pro" icon={<Zap size={14} />} />
          <Row label="Privacy" value=""   icon={<Shield size={14} />} />
          <Row label="Help"    value=""   icon={<HelpCircle size={14} />} />
        </Section>

        <button
          onClick={() => { setProfile({ onboardingComplete: false }); setActiveScreen("onboarding"); }}
          className="w-full py-3 text-[14px] text-muted-foreground border border-border rounded-2xl active:bg-muted"
        >
          Reset & restart onboarding
        </button>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground px-1 mb-2">{title}</p>
      <div className="rounded-2xl border border-border divide-y divide-border overflow-hidden">
        {children}
      </div>
    </div>
  );
}

function Row({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5">
      <div className="flex items-center gap-2 text-[14px] font-medium text-foreground">
        {icon && <span className="text-muted-foreground">{icon}</span>}
        {label}
      </div>
      <div className="flex items-center gap-1">
        <span className="text-[13px] text-muted-foreground">{value}</span>
        <ChevronRight size={14} className="text-muted-foreground" />
      </div>
    </div>
  );
}
