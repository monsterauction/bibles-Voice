import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { canAccess, Feature } from "@/lib/licensing/feature-gates";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id || null;

    const body = await request.json();
    const feature = body.feature as Feature;

    if (!feature) {
      return NextResponse.json(
        { error: "Feature is required" },
        { status: 400 }
      );
    }

    const result = await canAccess(userId, feature);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error checking feature access:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
