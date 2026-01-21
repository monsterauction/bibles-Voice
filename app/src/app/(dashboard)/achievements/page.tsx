"use client";

import { useRouter } from "next/navigation";
import { AchievementsScreen } from "@/components/achievements/AchievementsScreen";

export default function AchievementsPage() {
  const router = useRouter();

  return <AchievementsScreen onBack={() => router.back()} />;
}
