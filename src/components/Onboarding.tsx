"use client";

import { useState } from "react";
import { useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HagglLogo } from "@/components/Logo";
import {
  ArrowRight, Check, ChevronLeft,
  Sprout, RefreshCw, Gauge,
  Zap, CalendarDays, Telescope, Eye,
  Swords, Scale, Handshake,
  Target, Bot, Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Price set by negotiation style — user can update later in Settings
const STYLE_PRICES: Record<string, number> = {
  aggressive: 65500,   // aim below market floor
  balanced:   67500,   // near regional midpoint
  hands_off:  69000,   // closer to avg, low friction
};

type Step = "welcome" | "buyer_type" | "timeline" | "style" | "car" | "ready";
const TOTAL_STEPS = 4;

function StepDots({ current }: { current: number }) {
  return (
    <div className="flex gap-1.5 items-center">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "rounded-full transition-all duration-300",
            i <= current ? "w-4 h-1.5 bg-primary" : "w-1.5 h-1.5 bg-border"
          )}
        />
      ))}
    </div>
  );
}

type OptionCardProps = {
  label: string;
  sublabel?: string;
  selected: boolean;
  onClick: () => void;
  icon: React.ReactNode;
};

function OptionCard({ label, sublabel, selected, onClick, icon }: OptionCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left px-4 py-3.5 rounded-lg border transition-all duration-150 active:scale-[0.99]",
        selected
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground"
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-start gap-3">
          <span className={cn("mt-0.5 flex-shrink-0", selected ? "text-primary-foreground/80" : "text-muted-foreground")}>
            {icon}
          </span>
          <div>
            <p className="font-medium text-[15px]">{label}</p>
            {sublabel && (
              <p className={cn("text-[13px] mt-0.5", selected ? "text-primary-foreground/70" : "text-muted-foreground")}>
                {sublabel}
              </p>
            )}
          </div>
        </div>
        {selected && <Check size={15} strokeWidth={2.5} className="flex-shrink-0 ml-2" />}
      </div>
    </button>
  );
}

export function Onboarding() {
  const { setProfile, setActiveScreen } = useApp();
  const [step, setStep] = useState<Step>("welcome");
  const [buyerType, setBuyerType] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<string | null>(null);
  const [style, setStyle] = useState<string | null>(null);
  const [car, setCar] = useState("2024 BMW X5 xDrive40i");

  const stepOrder: Step[] = ["welcome", "buyer_type", "timeline", "style", "car", "ready"];
  const currentIndex = stepOrder.indexOf(step);
  const progressStep = Math.max(0, currentIndex - 1);

  const goNext = () => { const next = stepOrder[currentIndex + 1]; if (next) setStep(next); };
  const goBack = () => { const prev = stepOrder[currentIndex - 1]; if (prev) setStep(prev); };

  const derivedPrice = STYLE_PRICES[style ?? "balanced"] ?? 67500;

  const finish = () => {
    setProfile({
      buyerType: buyerType as never,
      timeline: timeline as never,
      negotiationStyle: style as never,
      targetCar: car,
      targetPrice: derivedPrice,
      onboardingComplete: true,
    });
    setActiveScreen("agent");
  };

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <div className="flex items-center justify-between px-5 pt-14 pb-4">
        {step !== "welcome" && step !== "ready" ? (
          <button onClick={goBack} className="p-1 -ml-1 text-muted-foreground active:text-foreground">
            <ChevronLeft size={22} />
          </button>
        ) : <div className="w-7" />}
        {step !== "welcome" && step !== "ready" && <StepDots current={progressStep} />}
        <div className="w-7" />
      </div>

      <div className="flex-1 flex flex-col px-5 pb-8">

        {/* Welcome */}
        {step === "welcome" && (
          <div className="flex-1 flex flex-col justify-between animate-slide-up">
            <div className="pt-4">
              <HagglLogo className="mb-8" />
              <h1 className="text-[34px] font-semibold tracking-tight leading-[1.1] text-foreground mb-4">
                Stop haggling.<br />Start Haggl‑ing.
              </h1>
              <p className="text-[17px] text-muted-foreground leading-relaxed">
                Your AI agent contacts dealers, collects offers, and negotiates while you do nothing.
              </p>
              <div className="mt-10 space-y-0">
                {[
                  { icon: <Target size={16} />, label: "Tell us what you want", sub: "Car and your buying style. 2 minutes." },
                  { icon: <Bot size={16} />,    label: "Agent goes to work",    sub: "Contacts dealers, handles deflections, 24/7." },
                  { icon: <Trophy size={16} />, label: "You pick the winner",   sub: "Clear comparison. Your call, always." },
                ].map(({ icon, label, sub }) => (
                  <div key={label} className="flex items-start gap-3 py-3.5 border-t border-border">
                    <span className="mt-0.5 text-muted-foreground flex-shrink-0">{icon}</span>
                    <div>
                      <p className="font-medium text-[14px]">{label}</p>
                      <p className="text-muted-foreground text-[13px]">{sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <Button onClick={goNext} className="w-full h-13 rounded-lg text-[15px] font-medium mt-6">
              Get started <ArrowRight size={16} className="ml-1" />
            </Button>
          </div>
        )}

        {/* Buyer type */}
        {step === "buyer_type" && (
          <div className="flex-1 flex flex-col animate-slide-up">
            <div className="flex-1">
              <h2 className="text-[24px] font-semibold tracking-tight leading-tight mb-2">What kind of buyer are you?</h2>
              <p className="text-muted-foreground text-[15px] mb-6">Haggl adapts its strategy to your experience level.</p>
              <div className="space-y-3">
                <OptionCard icon={<Sprout size={16} />}    label="First-time buyer"  sublabel="Never bought a car before — I want guidance."             selected={buyerType === "first_time"}  onClick={() => setBuyerType("first_time")} />
                <OptionCard icon={<RefreshCw size={16} />} label="Experienced buyer" sublabel="I've done this before, I just hate the process."          selected={buyerType === "experienced"} onClick={() => setBuyerType("experienced")} />
                <OptionCard icon={<Gauge size={16} />}     label="Car enthusiast"    sublabel="I know exactly what I want — just get me the best price." selected={buyerType === "enthusiast"}  onClick={() => setBuyerType("enthusiast")} />
              </div>
            </div>
            <Button onClick={goNext} disabled={!buyerType} className="w-full h-13 rounded-lg text-[15px] font-medium mt-6">Continue</Button>
          </div>
        )}

        {/* Timeline */}
        {step === "timeline" && (
          <div className="flex-1 flex flex-col animate-slide-up">
            <div className="flex-1">
              <h2 className="text-[24px] font-semibold tracking-tight leading-tight mb-2">When do you plan to buy?</h2>
              <p className="text-muted-foreground text-[15px] mb-6">
                {buyerType === "first_time" ? "No rush — Haggl will keep working until you're ready." : "Your timeline shapes how Haggl negotiates."}
              </p>
              <div className="space-y-3">
                <OptionCard icon={<Zap size={16} />}        label="This week"     sublabel="Haggl goes hard — urgency is a negotiating lever." selected={timeline === "this_week"}     onClick={() => setTimeline("this_week")} />
                <OptionCard icon={<CalendarDays size={16} />} label="This month"  sublabel="Plenty of time to run full competition."           selected={timeline === "this_month"}    onClick={() => setTimeline("this_month")} />
                <OptionCard icon={<Telescope size={16} />}  label="1–3 months"   sublabel="Gathering intel and setting market expectations."  selected={timeline === "1_3_months"}    onClick={() => setTimeline("1_3_months")} />
                <OptionCard icon={<Eye size={16} />}        label="Just browsing" sublabel="Curious what I could get if I decided to buy."    selected={timeline === "just_browsing"} onClick={() => setTimeline("just_browsing")} />
              </div>
            </div>
            <Button onClick={goNext} disabled={!timeline} className="w-full h-13 rounded-lg text-[15px] font-medium mt-6">Continue</Button>
          </div>
        )}

        {/* Style */}
        {step === "style" && (
          <div className="flex-1 flex flex-col animate-slide-up">
            <div className="flex-1">
              <h2 className="text-[24px] font-semibold tracking-tight leading-tight mb-2">How should Haggl negotiate?</h2>
              <p className="text-muted-foreground text-[15px] mb-6">This also sets your starting target price. You can adjust it later.</p>
              <div className="space-y-3">
                <OptionCard icon={<Swords size={16} />}    label="Aggressive"    sublabel={`Push hard — target $${STYLE_PRICES.aggressive.toLocaleString()} OTD. Low anchors, firm counters.`}  selected={style === "aggressive"} onClick={() => setStyle("aggressive")} />
                <OptionCard icon={<Scale size={16} />}     label="Balanced"      sublabel={`Data-driven — target $${STYLE_PRICES.balanced.toLocaleString()} OTD. Fair but firm. Most deals close here.`} selected={style === "balanced"}   onClick={() => setStyle("balanced")} />
                <OptionCard icon={<Handshake size={16} />} label="Collaborative" sublabel={`Friendly tone — target $${STYLE_PRICES.hands_off.toLocaleString()} OTD. Still negotiates, just more politely.`} selected={style === "hands_off"} onClick={() => setStyle("hands_off")} />
              </div>
            </div>
            <Button onClick={goNext} disabled={!style} className="w-full h-13 rounded-lg text-[15px] font-medium mt-6">Continue</Button>
          </div>
        )}

        {/* Car */}
        {step === "car" && (
          <div className="flex-1 flex flex-col animate-slide-up">
            <div className="flex-1">
              <h2 className="text-[24px] font-semibold tracking-tight leading-tight mb-2">What are you looking for?</h2>
              <p className="text-muted-foreground text-[15px] mb-6">Be as specific as you like — year, trim, color.</p>
              <Input
                value={car}
                onChange={(e) => setCar(e.target.value)}
                placeholder="e.g. 2024 BMW X5 xDrive40i"
                className="h-13 text-[15px] rounded-lg border-border"
              />
              <div className="mt-4 flex flex-wrap gap-2">
                {["2024 BMW X5 xDrive40i", "2024 Toyota Camry LE", "2025 Honda CR-V Hybrid", "2024 Tesla Model Y"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setCar(s)}
                    className="text-[13px] px-3 py-1.5 rounded-full border border-border bg-card text-foreground transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <Button onClick={goNext} disabled={!car.trim()} className="w-full h-13 rounded-lg text-[15px] font-medium mt-6">Continue</Button>
          </div>
        )}

        {/* Ready */}
        {step === "ready" && (
          <div className="flex-1 flex flex-col justify-between animate-slide-up">
            <div className="pt-4">
              <HagglLogo className="mb-6" />
              <h2 className="text-[26px] font-semibold tracking-tight leading-tight mb-3">Your agent is ready.</h2>
              <p className="text-muted-foreground text-[16px] leading-relaxed mb-8">
                Here's how Haggl will negotiate for you:
              </p>
              <div className="border border-border rounded-lg overflow-hidden divide-y divide-border">
                {[
                  { icon: <Target size={15} />,  label: "Vehicle", value: car },
                  { icon: <Scale size={15} />,   label: "Starting target", value: `$${derivedPrice.toLocaleString()} OTD · adjustable in settings` },
                  { icon: <CalendarDays size={15} />, label: "Timeline", value: { this_week: "This week", this_month: "This month", "1_3_months": "1–3 months", just_browsing: "Just browsing" }[timeline ?? ""] ?? "—" },
                  { icon: style === "aggressive" ? <Swords size={15} /> : style === "balanced" ? <Scale size={15} /> : <Handshake size={15} />, label: "Style", value: { aggressive: "Aggressive", balanced: "Balanced", hands_off: "Collaborative" }[style ?? ""] ?? "—" },
                ].map(({ icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3 p-4">
                    <span className="text-muted-foreground mt-0.5 flex-shrink-0">{icon}</span>
                    <div>
                      <p className="text-[12px] text-muted-foreground">{label}</p>
                      <p className="font-medium text-[14px]">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[13px] text-muted-foreground mt-4 text-center">
                Haggl will contact 6–10 nearby dealers and start negotiating immediately.
              </p>
            </div>
            <Button onClick={finish} className="w-full h-13 rounded-lg text-[15px] font-medium mt-6">
              Start negotiating <ArrowRight size={16} className="ml-1" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
