"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";

export interface FeatureAccessResult {
  allowed: boolean;
  reason?: "free_tier" | "subscription" | "purchase" | "not_allowed";
  upgradeRequired?: boolean;
  upgradeType?: "subscription" | "purchase";
  purchasePrice?: number;
  message?: string;
  isLoading: boolean;
}

export type Feature =
  | "library_upload"
  | "ocr_scanner"
  | "voice_marketplace"
  | "cloud_sync"
  | "multi_voice"
  | "soundscapes"
  | "dictionary"
  | "multi_view"
  | "semantic_search"
  | "reading_analytics"
  | "premium_voices"
  | "all_bibles"
  | "animated_videos";

const FREE_BIBLE_CODES = ["KJV", "ASV", "WEB", "BBE"];

/**
 * Hook to check if the current user can access a specific feature
 */
export function useFeatureAccess(feature: Feature): FeatureAccessResult {
  const { data: session, status } = useSession();
  const [result, setResult] = useState<FeatureAccessResult>({
    allowed: false,
    isLoading: true,
  });

  useEffect(() => {
    async function checkAccess() {
      // Still loading session
      if (status === "loading") {
        return;
      }

      // No user = no access to premium features
      if (!session?.user) {
        setResult({
          allowed: false,
          reason: "not_allowed",
          upgradeRequired: true,
          upgradeType: "subscription",
          message: "Please sign in to access this feature",
          isLoading: false,
        });
        return;
      }

      try {
        const response = await fetch("/api/access/feature", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ feature }),
        });

        if (response.ok) {
          const data = await response.json();
          setResult({ ...data, isLoading: false });
        } else {
          // Fallback - assume FREE tier
          setResult({
            allowed: false,
            upgradeRequired: true,
            upgradeType: "subscription",
            message: `${feature} requires a PAID subscription`,
            isLoading: false,
          });
        }
      } catch (error) {
        console.error("Error checking feature access:", error);
        // On error, assume FREE tier for safety
        setResult({
          allowed: false,
          upgradeRequired: true,
          upgradeType: "subscription",
          message: "Error checking access",
          isLoading: false,
        });
      }
    }

    checkAccess();
  }, [feature, session, status]);

  return result;
}

/**
 * Hook to check if the current user can access a specific Bible translation
 */
export function useBibleAccess(bibleCode: string): FeatureAccessResult {
  const { data: session, status } = useSession();
  const [result, setResult] = useState<FeatureAccessResult>({
    allowed: false,
    isLoading: true,
  });

  useEffect(() => {
    async function checkAccess() {
      if (status === "loading") {
        return;
      }

      const normalizedCode = bibleCode.toUpperCase();

      // FREE Bibles are always accessible
      if (FREE_BIBLE_CODES.includes(normalizedCode)) {
        setResult({
          allowed: true,
          reason: "free_tier",
          isLoading: false,
        });
        return;
      }

      // No user = only FREE Bibles
      if (!session?.user) {
        setResult({
          allowed: false,
          reason: "not_allowed",
          upgradeRequired: true,
          upgradeType: "purchase",
          purchasePrice: 1.99,
          message: `${bibleCode} requires purchase ($1.99) or subscription`,
          isLoading: false,
        });
        return;
      }

      try {
        const response = await fetch("/api/access/bible", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bibleCode }),
        });

        if (response.ok) {
          const data = await response.json();
          setResult({ ...data, isLoading: false });
        } else {
          setResult({
            allowed: false,
            upgradeRequired: true,
            upgradeType: "purchase",
            purchasePrice: 1.99,
            message: `${bibleCode} - Buy for $1.99 or subscribe`,
            isLoading: false,
          });
        }
      } catch (error) {
        console.error("Error checking Bible access:", error);
        setResult({
          allowed: false,
          upgradeRequired: true,
          upgradeType: "purchase",
          purchasePrice: 1.99,
          message: "Error checking access",
          isLoading: false,
        });
      }
    }

    checkAccess();
  }, [bibleCode, session, status]);

  return result;
}

/**
 * Hook to get user's subscription tier info
 */
export function useUserTier() {
  const { data: session, status } = useSession();
  const [tier, setTier] = useState<{
    tier: "FREE" | "PREMIUM" | "PRO";
    isSubscribed: boolean;
    subscriptionEnds?: Date;
    features: Feature[];
    isLoading: boolean;
  }>({
    tier: "FREE",
    isSubscribed: false,
    features: [],
    isLoading: true,
  });

  useEffect(() => {
    async function fetchTier() {
      if (status === "loading") {
        return;
      }

      if (!session?.user) {
        setTier({
          tier: "FREE",
          isSubscribed: false,
          features: [],
          isLoading: false,
        });
        return;
      }

      try {
        const response = await fetch("/api/access/tier");

        if (response.ok) {
          const data = await response.json();
          setTier({
            ...data,
            subscriptionEnds: data.subscriptionEnds
              ? new Date(data.subscriptionEnds)
              : undefined,
            isLoading: false,
          });
        } else {
          setTier({
            tier: "FREE",
            isSubscribed: false,
            features: [],
            isLoading: false,
          });
        }
      } catch (error) {
        console.error("Error fetching tier info:", error);
        setTier({
          tier: "FREE",
          isSubscribed: false,
          features: [],
          isLoading: false,
        });
      }
    }

    fetchTier();
  }, [session, status]);

  return tier;
}

/**
 * Utility to check if user is on FREE tier (client-side quick check)
 */
export function useIsFreeUser(): boolean {
  const { tier, isLoading } = useUserTier();
  if (isLoading) return true; // Assume FREE while loading
  return tier === "FREE";
}

export default useFeatureAccess;
