"use client";

import { useApp } from "@/lib/store";
import { Onboarding } from "@/components/Onboarding";
import { BottomNav } from "@/components/BottomNav";
import { AgentScreen } from "@/components/screens/AgentScreen";
import { OverviewScreen } from "@/components/screens/OverviewScreen";
import { InboxScreen } from "@/components/screens/InboxScreen";
import { DealsScreen } from "@/components/screens/DealsScreen";
import { MarketScreen } from "@/components/screens/MarketScreen";
import { SettingsScreen } from "@/components/screens/SettingsScreen";

export default function Home() {
  const { profile, activeScreen } = useApp();

  if (!profile.onboardingComplete || activeScreen === "onboarding") {
    return <Onboarding />;
  }

  return (
    <div className="relative min-h-dvh bg-background">
      {/* Agent: fills space above the fixed nav bar */}
      {activeScreen === "agent" && <AgentScreen />}

      {/* All other screens: scrollable, padded so content clears the fixed nav */}
      {activeScreen !== "agent" && (
        <div className="overflow-y-auto h-dvh pb-nav">
          {activeScreen === "overview"  && <OverviewScreen />}
          {activeScreen === "inbox"     && <InboxScreen />}
          {activeScreen === "deals"     && <DealsScreen />}
          {activeScreen === "market"    && <MarketScreen />}
          {activeScreen === "settings"  && <SettingsScreen />}
        </div>
      )}

      <BottomNav />
    </div>
  );
}
