"use client";

import { useRouter } from "next/navigation";
import { HandwritingScreen } from "@/components/handwriting/HandwritingScreen";

export default function HandwritingPage() {
  const router = useRouter();

  return <HandwritingScreen onBack={() => router.back()} />;
}
