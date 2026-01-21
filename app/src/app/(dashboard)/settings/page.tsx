"use client";

import { useRouter } from "next/navigation";
import { SettingsScreen } from "@/components/settings/SettingsScreen";

export default function SettingsPage() {
  const router = useRouter();

  return <SettingsScreen onBack={() => router.back()} />;
}
