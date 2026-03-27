"use client";

import { useEffect, useRef } from "react";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Bot, LayoutDashboard, Inbox, HandshakeIcon, BarChart3 } from "lucide-react";

type Screen = "agent" | "overview" | "inbox" | "deals" | "market";

const tabs: { id: Screen; label: string; icon: React.ElementType }[] = [
  { id: "agent",    label: "Agent",    icon: Bot },
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "inbox",    label: "Inbox",    icon: Inbox },
  { id: "deals",    label: "Deals",    icon: HandshakeIcon },
  { id: "market",   label: "Market",   icon: BarChart3 },
];

export function BottomNav() {
  const { activeScreen, setActiveScreen, dealers } = useApp();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const update = () => {
      if (navRef.current) {
        const h = navRef.current.getBoundingClientRect().height;
        document.documentElement.style.setProperty("--nav-height", `${h}px`);
      }
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const inboxBadge  = 2;
  const dealsBadge  = dealers.filter((d) => d.offerPrice !== null).length;
  const badges: Partial<Record<Screen, number>> = { inbox: inboxBadge, deals: dealsBadge };

  const activeTab = activeScreen;

  return (
    <nav ref={navRef} className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t border-border pb-safe z-50">
      <div className="flex items-center justify-around px-1 pt-2">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          const badge  = badges[id];
          return (
            <button
              key={id}
              onClick={() => setActiveScreen(id)}
              className="flex flex-col items-center gap-1 px-2 py-1 min-w-[52px] active:opacity-60 transition-opacity"
            >
              <div className="relative">
                <Icon
                  size={22}
                  strokeWidth={active ? 2.2 : 1.6}
                  className={active ? "text-primary" : "text-muted-foreground"}
                />
                {badge !== undefined && badge > 0 && (
                  <span className={cn(
                    "absolute -top-1.5 -right-2.5 text-[10px] font-bold min-w-[16px] h-4 rounded-full flex items-center justify-center px-1 leading-none",
                    id === "inbox" ? "bg-haggl-red text-white" : "bg-muted text-muted-foreground"
                  )}>
                    {badge}
                  </span>
                )}
              </div>
              <span className={cn("text-[10px] font-medium", active ? "text-primary font-semibold" : "text-muted-foreground")}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
