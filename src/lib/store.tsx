"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

export type BuyerProfile = {
  timeline: "this_week" | "this_month" | "1_3_months" | "just_browsing" | null;
  buyerType: "first_time" | "experienced" | "enthusiast" | null;
  negotiationStyle: "aggressive" | "balanced" | "hands_off" | null;
  targetCar: string;
  targetPrice: number;
  location: string;
  onboardingComplete: boolean;
};

export type DealerStatus = "waiting" | "offered" | "active" | "deflecting" | "no_reply";

export type Dealer = {
  id: string;
  name: string;
  initials: string;
  distance: string;
  stock: string;
  dealerType: string;
  status: DealerStatus;
  offerPrice: number | null;
  offerType: "written" | "verbal" | null;
  daysOnLot: number;
  lotBarPosition: number;
  responseTime: string;
  touchesToOffer: string;
  docFee: string | null;
  offerExpires: string | null;
  thread: Array<{ text: string; time: string; active: boolean }>;
  insight: string;
  insightType: "positive" | "warning" | "neutral";
};

export type AppState = {
  profile: BuyerProfile;
  setProfile: (p: Partial<BuyerProfile>) => void;
  activeScreen: "onboarding" | "agent" | "overview" | "inbox" | "deals" | "market" | "settings";
  setActiveScreen: (s: AppState["activeScreen"]) => void;
  dealers: Dealer[];
};

const defaultDealers: Dealer[] = [
  {
    id: "bmw-north",
    name: "BMW of North Houston",
    initials: "BN",
    distance: "24.6 mi",
    stock: "#BX24891",
    dealerType: "Independent dealer",
    status: "offered",
    offerPrice: 67240,
    offerType: "written",
    daysOnLot: 68,
    lotBarPosition: 75,
    responseTime: "4 hours",
    touchesToOffer: "2 emails",
    docFee: null,
    offerExpires: "Fri Mar 28",
    thread: [
      { text: "Written offer received — $67,240 OTD", time: "2h ago", active: true },
      { text: "Follow-up sent — competitive framing, referenced 68 days on lot", time: "Yesterday", active: true },
      { text: "Initial outreach sent", time: "2 days ago", active: false },
    ],
    insight: "Best offer in campaign · $2,100 below regional avg · expires in 3 days",
    insightType: "positive",
  },
  {
    id: "sterling",
    name: "Sterling BMW",
    initials: "SB",
    distance: "31.2 mi",
    stock: "#SB5821",
    dealerType: "Group dealer",
    status: "offered",
    offerPrice: 68100,
    offerType: "verbal",
    daysOnLot: 41,
    lotBarPosition: 45,
    responseTime: "11 hours",
    touchesToOffer: "1 call",
    docFee: "Unconfirmed",
    offerExpires: null,
    thread: [
      { text: "Verbal offer given on call — $68,100 OTD, doc fee not confirmed", time: "5h ago", active: true },
      { text: "Initial outreach sent", time: "2 days ago", active: false },
    ],
    insight: "Verbal only — get a written OTD before acting. Doc fee could add $400–600.",
    insightType: "warning",
  },
  {
    id: "park-place",
    name: "Park Place BMW",
    initials: "PP",
    distance: "18.9 mi",
    stock: "#PP3302",
    dealerType: "Group dealer",
    status: "deflecting",
    offerPrice: null,
    offerType: null,
    daysOnLot: 25,
    lotBarPosition: 28,
    responseTime: "8 hours",
    touchesToOffer: "—",
    docFee: null,
    offerExpires: null,
    thread: [
      { text: "Haggl replied — clean deal framing, referenced buyer's pre-approval and timeline", time: "3h ago", active: true },
      { text: "Dealer replied — \"come in and we'll work something out\"", time: "8h ago", active: true },
      { text: "Initial outreach sent", time: "2 days ago", active: false },
    ],
    insight: "Come in first deflection — Haggl replied with remote-deal framing.",
    insightType: "neutral",
  },
  {
    id: "autonation",
    name: "AutoNation BMW Houston",
    initials: "AN",
    distance: "12.1 mi",
    stock: "#AN9021",
    dealerType: "Group dealer",
    status: "no_reply",
    offerPrice: null,
    offerType: null,
    daysOnLot: 33,
    lotBarPosition: 37,
    responseTime: "—",
    touchesToOffer: "—",
    docFee: null,
    offerExpires: null,
    thread: [
      { text: "2nd follow-up sent", time: "8h ago", active: false },
      { text: "Initial outreach sent", time: "3 days ago", active: false },
    ],
    insight: "72h no reply — 2nd follow-up sent.",
    insightType: "neutral",
  },
  {
    id: "momentum",
    name: "Momentum BMW",
    initials: "MB",
    distance: "28.4 mi",
    stock: "#MB1104",
    dealerType: "Group dealer",
    status: "deflecting",
    offerPrice: null,
    offerType: null,
    daysOnLot: 19,
    lotBarPosition: 21,
    responseTime: "6 hours",
    touchesToOffer: "—",
    docFee: null,
    offerExpires: null,
    thread: [
      { text: "Haggl responded to budget question with market anchoring", time: "4h ago", active: true },
      { text: "Dealer asked for budget — budget deflection", time: "Yesterday", active: true },
      { text: "Initial outreach sent", time: "3 days ago", active: false },
    ],
    insight: "Budget question deflection — Haggl anchored to market data.",
    insightType: "neutral",
  },
  {
    id: "david-taylor",
    name: "David Taylor BMW",
    initials: "DT",
    distance: "41.0 mi",
    stock: "#DT5567",
    dealerType: "Independent dealer",
    status: "waiting",
    offerPrice: null,
    offerType: null,
    daysOnLot: 14,
    lotBarPosition: 16,
    responseTime: "—",
    touchesToOffer: "—",
    docFee: null,
    offerExpires: null,
    thread: [
      { text: "Initial outreach sent", time: "Yesterday", active: false },
    ],
    insight: "Initial email sent — awaiting reply.",
    insightType: "neutral",
  },
];

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<BuyerProfile>({
    timeline: null,
    buyerType: null,
    negotiationStyle: null,
    targetCar: "2024 BMW X5 xDrive40i",
    targetPrice: 67500,
    location: "Houston, TX",
    onboardingComplete: false,
  });

  const [activeScreen, setActiveScreen] = useState<AppState["activeScreen"]>("agent");

  const setProfile = (p: Partial<BuyerProfile>) => {
    setProfileState((prev) => ({ ...prev, ...p }));
  };

  return (
    <AppContext.Provider value={{ profile, setProfile, activeScreen, setActiveScreen, dealers: defaultDealers }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
