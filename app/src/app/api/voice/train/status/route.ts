/**
 * Voice Training Status API
 * Get status and progress of voice training jobs
 *
 * GET /api/voice/train/status?voiceId=xxx
 *
 * Created: browneyes13 session - Jan 2026
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getVoiceTrainingService } from '@/lib/voice-training';

export async function GET(request: NextRequest) {
  try {
    // Get session
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const { searchParams } = new URL(request.url);
    const voiceId = searchParams.get('voiceId');

    if (!voiceId) {
      return NextResponse.json(
        { error: 'voiceId parameter is required' },
        { status: 400 }
      );
    }

    // Get the cloned voice record
    const clonedVoice = await prisma.clonedVoice.findUnique({
      where: { id: voiceId },
    });

    if (!clonedVoice) {
      return NextResponse.json(
        { error: 'Voice not found' },
        { status: 404 }
      );
    }

    // Verify ownership
    if (clonedVoice.userId !== userId) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    // Get progress from voice training service if job exists
    let progress = null;
    if (clonedVoice.trainingJobId) {
      const voiceTrainingService = getVoiceTrainingService();
      progress = await voiceTrainingService.getProgress(clonedVoice.trainingJobId);
    }

    // Map database status to progress info
    const statusMap: Record<string, { progress: number; message: string }> = {
      PENDING: { progress: 0, message: 'Waiting for payment...' },
      TRAINING: { progress: 50, message: 'Training voice model (15-30 minutes)...' },
      READY: { progress: 100, message: 'Voice training complete!' },
      FAILED: { progress: 0, message: 'Training failed' },
    };

    const statusInfo = statusMap[clonedVoice.status] || { progress: 0, message: 'Unknown status' };

    return NextResponse.json({
      voiceId: clonedVoice.id,
      name: clonedVoice.name,
      status: clonedVoice.status,
      progress: progress?.progress || statusInfo.progress,
      message: progress?.message || statusInfo.message,
      logs: progress?.logs,
      modelUrl: clonedVoice.modelUrl,
      previewUrl: clonedVoice.previewUrl,
      createdAt: clonedVoice.createdAt,
    });
  } catch (error) {
    console.error('Get training status error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
