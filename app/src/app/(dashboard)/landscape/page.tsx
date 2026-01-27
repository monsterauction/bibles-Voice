"use client";

import { useRouter } from "next/navigation";
import { LandscapeScreen } from "@/components/landscape/LandscapeScreen";

export default function LandscapePage() {
  const router = useRouter();

  return <LandscapeScreen onBack={() => router.back()} />;
}
