"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ProfileScreen } from "@/components/profile/ProfileScreen";
import { useFeatureAccess } from "@/hooks/useFeatureAccess";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const premiumAccess = useFeatureAccess("library_upload");

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push("/login");
  };

  const handleUpgrade = () => {
    router.push("/pricing");
  };

  const handleEditProfile = () => {
    router.push("/settings");
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#2a1810]">
        <div className="text-[#c9a227] text-xl font-serif">Loading...</div>
      </div>
    );
  }

  return (
    <ProfileScreen
      userName={session?.user?.name || "Reader"}
      userEmail={session?.user?.email || ""}
      userAvatar={session?.user?.image || undefined}
      isPremium={premiumAccess.allowed}
      onLogout={handleLogout}
      onUpgrade={handleUpgrade}
      onEditProfile={handleEditProfile}
    />
  );
}
