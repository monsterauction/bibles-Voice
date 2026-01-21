import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/**
 * GET /api/bible/preview/[code]
 * Returns sample verses for a translation preview
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const translation = await prisma.bibleTranslation.findUnique({
      where: { code: code.toUpperCase() },
      select: {
        id: true,
        code: true,
        name: true,
        language: true,
        description: true,
        sampleVerses: true,
        fileSize: true,
        verseCount: true,
        bookCount: true,
        hasRedLetter: true,
        isPublicDomain: true,
        copyright: true,
      },
    });

    if (!translation) {
      return NextResponse.json(
        { error: "Translation not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      translation,
      // Sample verses are stored in the sampleVerses JSON field
      // Format: { "John 3:16": "For God so loved...", "Psalm 23:1": "The Lord is my shepherd..." }
      sampleVerses: translation.sampleVerses || {},
    });
  } catch (error) {
    console.error("Error fetching Bible preview:", error);
    return NextResponse.json(
      { error: "Failed to fetch Bible preview" },
      { status: 500 }
    );
  }
}
