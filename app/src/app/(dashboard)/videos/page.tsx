"use client";

import { useRouter } from "next/navigation";
import { VideosScreen } from "@/components/videos/VideosScreen";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";

export default function VideosPage() {
  const router = useRouter();
  const premiumAccess = useFeatureAccess("animated_videos");

  return (
    <VideosScreen
      isPremiumUser={premiumAccess.allowed}
      onBack={() => router.back()}
    />
  );
}
