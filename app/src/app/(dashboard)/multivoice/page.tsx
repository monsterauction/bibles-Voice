"use client";

import { useRouter } from "next/navigation";
import { MultiVoiceScreen } from "@/components/multivoice/MultiVoiceScreen";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";

export default function MultiVoicePage() {
  const router = useRouter();
  const premiumAccess = useFeatureAccess("multi_voice");

  return (
    <MultiVoiceScreen
      isPremiumUser={premiumAccess.allowed}
      onBack={() => router.back()}
    />
  );
}
