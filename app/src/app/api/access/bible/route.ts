import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { canAccessBible } from "@/lib/licensing/feature-gates";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id || null;

    const body = await request.json();
    const bibleCode = body.bibleCode as string;

    if (!bibleCode) {
      return NextResponse.json(
        { error: "Bible code is required" },
        { status: 400 }
      );
    }

    const result = await canAccessBible(userId, bibleCode);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error checking Bible access:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
