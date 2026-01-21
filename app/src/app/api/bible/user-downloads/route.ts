import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

/**
 * GET /api/bible/user-downloads
 * Returns list of translations the user has downloaded
 * Used to sync UI with IndexedDB state
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const downloads = await prisma.userBibleDownload.findMany({
      where: { userId: session.user.id },
      include: {
        translation: {
          select: {
            code: true,
            name: true,
            language: true,
            fileSize: true,
            verseCount: true,
            bookCount: true,
          },
        },
      },
      orderBy: { lastAccessedAt: "desc" },
    });

    return NextResponse.json({
      downloads: downloads.map((d) => ({
        code: d.translation.code,
        name: d.translation.name,
        language: d.translation.language,
        fileSize: d.translation.fileSize,
        verseCount: d.translation.verseCount,
        bookCount: d.translation.bookCount,
        downloadedAt: d.downloadedAt,
        lastAccessedAt: d.lastAccessedAt,
      })),
    });
  } catch (error) {
    console.error("Error fetching user downloads:", error);
    return NextResponse.json(
      { error: "Failed to fetch downloads" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/bible/user-downloads
 * Remove a translation from user's download history
 * Body: { code: "KJV" }
 */
export async function DELETE(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const { code } = await request.json();
    if (!code) {
      return NextResponse.json(
        { error: "Translation code required" },
        { status: 400 }
      );
    }

    // Find the translation
    const translation = await prisma.bibleTranslation.findUnique({
      where: { code: code.toUpperCase() },
      select: { id: true },
    });

    if (!translation) {
      return NextResponse.json(
        { error: "Translation not found" },
        { status: 404 }
      );
    }

    // Delete the download record
    await prisma.userBibleDownload.deleteMany({
      where: {
        userId: session.user.id,
        translationId: translation.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting download record:", error);
    return NextResponse.json(
      { error: "Failed to delete download record" },
      { status: 500 }
    );
  }
}
