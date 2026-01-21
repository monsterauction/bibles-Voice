import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserTierInfo } from "@/lib/licensing/feature-gates";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({
        tier: "FREE",
        isSubscribed: false,
        features: [],
      });
    }

    const tierInfo = await getUserTierInfo(session.user.id);

    return NextResponse.json(tierInfo);
  } catch (error) {
    console.error("Error getting tier info:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
