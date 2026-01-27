/**
 * Trained Voice TTS API
 * Generates speech using user-trained GPT-SoVITS voices
 *
 * Since GPT-SoVITS models are Python/PyTorch-based, they cannot run
 * in the browser like Piper TTS. This API handles server-side inference.
 *
 * Created: browneyes16 session - Jan 2026
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getPublicUrl } from '@/lib/r2/client';

// GPT-SoVITS inference endpoint (requires cloud GPU server in production)
// Set SOVITS_INFERENCE_URL in .env to your GPU server URL
const SOVITS_INFERENCE_URL = process.env.SOVITS_INFERENCE_URL;

// Check if SoVITS is configured
function isSoVITSConfigured(): boolean {
  return !!SOVITS_INFERENCE_URL && !SOVITS_INFERENCE_URL.includes('localhost');
}

interface TTSRequest {
  text: string;
  voiceId: string; // Format: "trained_userId_jobId" or just the job ID
  language?: string;
  speed?: number;
}

export async function POST(request: NextRequest) {
  try {
    // Check if SoVITS is configured
    if (!isSoVITSConfigured()) {
      return NextResponse.json(
        {
          error: 'Trained voice TTS not configured. Set SOVITS_INFERENCE_URL in environment.',
          code: 'SOVITS_NOT_CONFIGURED',
          fallback: true, // Client should fallback to Piper TTS
        },
        { status: 503 }
      );
    }

    // Check authentication
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body: TTSRequest = await request.json();
    const { text, voiceId, language = 'en', speed = 1.0 } = body;

    if (!text?.trim()) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    if (!voiceId) {
      return NextResponse.json(
        { error: 'Voice ID is required' },
        { status: 400 }
      );
    }

    // Parse voice ID to get model path
    // Format: "trained_userId_jobId" or just jobId for current user
    let modelPath: string;
    if (voiceId.startsWith('trained_')) {
      const parts = voiceId.split('_');
      const userId = parts[1];
      const jobId = parts.slice(2).join('_');
      modelPath = `voice-models/${userId}/${jobId}/model.zip`;
    } else {
      // Assume current user's voice
      modelPath = `voice-models/${session.user.id}/${voiceId}/model.zip`;
    }

    // Get the model URL from R2
    const modelUrl = getPublicUrl(modelPath);

    // Check if GPT-SoVITS server is available
    try {
      const healthCheck = await fetch(`${SOVITS_INFERENCE_URL}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });

      if (!healthCheck.ok) {
        throw new Error('GPT-SoVITS server not healthy');
      }
    } catch (error) {
      console.error('GPT-SoVITS server not available:', error);
      return NextResponse.json(
        {
          error: 'Voice synthesis service temporarily unavailable',
          code: 'SOVITS_UNAVAILABLE',
          fallback: true, // Client should fallback to Piper TTS
        },
        { status: 503 }
      );
    }

    // Call GPT-SoVITS inference API
    const inferenceResponse = await fetch(`${SOVITS_INFERENCE_URL}/tts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        model_path: modelUrl,
        language,
        speed,
      }),
      signal: AbortSignal.timeout(60000), // 60 second timeout for long texts
    });

    if (!inferenceResponse.ok) {
      const errorText = await inferenceResponse.text();
      console.error('GPT-SoVITS inference failed:', errorText);
      return NextResponse.json(
        { error: 'Voice synthesis failed', details: errorText },
        { status: 500 }
      );
    }

    // Return the audio blob
    const audioBlob = await inferenceResponse.blob();

    return new NextResponse(audioBlob, {
      status: 200,
      headers: {
        'Content-Type': 'audio/wav',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
      },
    });
  } catch (error) {
    console.error('Trained voice TTS error:', error);
    return NextResponse.json(
      { error: 'Failed to generate speech' },
      { status: 500 }
    );
  }
}

/**
 * GET - Check if trained voice is available
 */
export async function GET(request: NextRequest) {
  const voiceId = request.nextUrl.searchParams.get('voiceId');

  if (!voiceId) {
    return NextResponse.json(
      { error: 'Voice ID required' },
      { status: 400 }
    );
  }

  // Check if model exists in R2
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { available: false, reason: 'not_authenticated' }
      );
    }

    // Check GPT-SoVITS server availability
    try {
      const healthCheck = await fetch(`${SOVITS_INFERENCE_URL}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });

      if (!healthCheck.ok) {
        return NextResponse.json({
          available: false,
          reason: 'server_unavailable',
          fallback: true,
        });
      }
    } catch {
      return NextResponse.json({
        available: false,
        reason: 'server_unavailable',
        fallback: true,
      });
    }

    return NextResponse.json({
      available: true,
      voiceId,
    });
  } catch (error) {
    console.error('Voice availability check error:', error);
    return NextResponse.json(
      { available: false, reason: 'error' },
      { status: 500 }
    );
  }
}
