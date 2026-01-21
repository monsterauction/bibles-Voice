/**
 * Replicate Webhook Handler
 * Receives notifications when GPT-SoVITS training completes
 *
 * POST /api/voice/train/webhook
 *
 * Created: browneyes13 session - Jan 2026
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getVoiceTrainingService } from '@/lib/voice-training';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      id: predictionId,
      status,
      output,
      error,
      metrics,
    } = body;

    console.log(`Replicate webhook received: ${predictionId} - ${status}`);

    // Handle the webhook in the voice training service
    const voiceTrainingService = getVoiceTrainingService();
    await voiceTrainingService.handleWebhook(
      predictionId,
      status,
      output,
      error,
      metrics
    );

    // Find the cloned voice record by training job ID
    // Note: This requires matching the job ID, not the Replicate prediction ID
    // In production, you'd store the mapping
    if (status === 'succeeded' && output) {
      // Find cloned voice with this training job
      const clonedVoices = await prisma.clonedVoice.findMany({
        where: {
          status: 'TRAINING',
        },
      });

      for (const voice of clonedVoices) {
        // Check if this voice's job matches
        const job = voiceTrainingService.getJob(voice.trainingJobId || '');
        if (job?.replicateId === predictionId) {
          // Update the cloned voice with trained model URL
          await prisma.clonedVoice.update({
            where: { id: voice.id },
            data: {
              status: 'READY',
              modelUrl: output.zip_url || output.oss_zip_url || null,
              previewUrl: output.audio_url || null,
            },
          });

          console.log(`Voice training completed for ${voice.id}`);
          break;
        }
      }
    } else if (status === 'failed') {
      // Find and mark failed
      const clonedVoices = await prisma.clonedVoice.findMany({
        where: {
          status: 'TRAINING',
        },
      });

      for (const voice of clonedVoices) {
        const job = voiceTrainingService.getJob(voice.trainingJobId || '');
        if (job?.replicateId === predictionId) {
          await prisma.clonedVoice.update({
            where: { id: voice.id },
            data: {
              status: 'FAILED',
            },
          });
          break;
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Replicate webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
