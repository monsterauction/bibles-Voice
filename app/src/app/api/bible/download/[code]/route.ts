import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSignedDownloadUrl, getPublicUrl } from "@/lib/r2/client";

/**
 * GET /api/bible/download/[code]
 * Returns download URL for a Bible translation
 * Requires authentication
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required to download Bibles" },
        { status: 401 }
      );
    }

    const { code } = await params;
    const upperCode = code.toUpperCase();

    // Find the translation
    const translation = await prisma.bibleTranslation.findUnique({
      where: { code: upperCode },
      select: {
        id: true,
        code: true,
        name: true,
        fileUrl: true,
        fileSize: true,
        isPublicDomain: true,
      },
    });

    if (!translation) {
      return NextResponse.json(
        { error: "Translation not found" },
        { status: 404 }
      );
    }

    // Record/update the download
    await prisma.userBibleDownload.upsert({
      where: {
        userId_translationId: {
          userId: session.user.id,
          translationId: translation.id,
        },
      },
      update: {
        lastAccessedAt: new Date(),
      },
      create: {
        userId: session.user.id,
        translationId: translation.id,
      },
    });

    // Generate download URL
    let downloadUrl: string;

    if (translation.fileUrl.startsWith("http")) {
      // Already a full URL (public bucket)
      downloadUrl = translation.fileUrl;
    } else {
      // Generate signed URL for private bucket
      try {
        downloadUrl = await getSignedDownloadUrl(translation.fileUrl);
      } catch {
        // Fallback to public URL if signing fails
        downloadUrl = getPublicUrl(translation.fileUrl);
      }
    }

    return NextResponse.json({
      code: translation.code,
      name: translation.name,
      downloadUrl,
      fileSize: translation.fileSize,
    });
  } catch (error) {
    console.error("Error generating Bible download URL:", error);
    return NextResponse.json(
      { error: "Failed to generate download URL" },
      { status: 500 }
    );
  }
}
