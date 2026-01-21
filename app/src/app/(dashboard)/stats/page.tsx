"use client";

import { useRouter } from "next/navigation";
import { StatsScreen } from "@/components/stats/StatsScreen";

export default function StatsPage() {
  const router = useRouter();

  return <StatsScreen onBack={() => router.back()} />;
}
