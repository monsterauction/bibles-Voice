/**
 * Replicate API Client for GPT-SoVITS Voice Training
 * Handles communication with Replicate API for the $49 voice training feature
 *
 * Model: douwantech/gpt-sovits-train
 * Cost: ~$0.000975/sec (~$1.50 per voice)
 *
 * Created: browneyes13 session - Jan 2026
 */

import {
  ReplicatePrediction,
  ReplicateTrainingInput,
  ReplicateTrainingOutput,
} from './types';

const REPLICATE_API_URL = 'https://api.replicate.com/v1';
const GPT_SOVITS_MODEL = 'douwantech/gpt-sovits-train';
const GPT_SOVITS_VERSION = 'latest'; // Will resolve to latest version

export class ReplicateClient {
  private apiToken: string;

  constructor(apiToken?: string) {
    this.apiToken = apiToken || process.env.REPLICATE_API_TOKEN || '';
    if (!this.apiToken) {
      throw new Error('REPLICATE_API_TOKEN is required');
    }
  }

  /**
   * Start a voice training job
   */
  async startTraining(
    audioUrl: string,
    webhookUrl?: string
  ): Promise<ReplicatePrediction> {
    const input: ReplicateTrainingInput = {
      audio_or_video_url: audioUrl,
    };

    const body: Record<string, unknown> = {
      version: await this.getLatestVersion(),
      input,
    };

    // Add webhook if provided
    if (webhookUrl) {
      body.webhook = webhookUrl;
      body.webhook_events_filter = ['completed'];
    }

    const response = await fetch(`${REPLICATE_API_URL}/predictions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to start training: ${error}`);
    }

    return response.json();
  }

  /**
   * Get the status of a training job
   */
  async getTrainingStatus(predictionId: string): Promise<ReplicatePrediction> {
    const response = await fetch(
      `${REPLICATE_API_URL}/predictions/${predictionId}`,
      {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
        },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get training status: ${error}`);
    }

    return response.json();
  }

  /**
   * Cancel a training job
   */
  async cancelTraining(predictionId: string): Promise<ReplicatePrediction> {
    const response = await fetch(
      `${REPLICATE_API_URL}/predictions/${predictionId}/cancel`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
        },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to cancel training: ${error}`);
    }

    return response.json();
  }

  /**
   * Wait for training to complete (polling)
   */
  async waitForCompletion(
    predictionId: string,
    options: {
      pollInterval?: number; // ms between polls (default: 5000)
      timeout?: number;      // max wait time in ms (default: 30 min)
      onProgress?: (prediction: ReplicatePrediction) => void;
    } = {}
  ): Promise<ReplicatePrediction> {
    const {
      pollInterval = 5000,
      timeout = 30 * 60 * 1000, // 30 minutes
      onProgress,
    } = options;

    const startTime = Date.now();

    while (true) {
      const prediction = await this.getTrainingStatus(predictionId);

      onProgress?.(prediction);

      if (prediction.status === 'succeeded') {
        return prediction;
      }

      if (prediction.status === 'failed') {
        throw new Error(`Training failed: ${prediction.error || 'Unknown error'}`);
      }

      if (prediction.status === 'canceled') {
        throw new Error('Training was cancelled');
      }

      // Check timeout
      if (Date.now() - startTime > timeout) {
        throw new Error('Training timed out');
      }

      // Wait before next poll
      await new Promise(resolve => setTimeout(resolve, pollInterval));
    }
  }

  /**
   * Get the trained model ZIP from a completed prediction
   */
  async getTrainedModelUrl(
    prediction: ReplicatePrediction
  ): Promise<string | null> {
    if (prediction.status !== 'succeeded' || !prediction.output) {
      return null;
    }

    const output = prediction.output as ReplicateTrainingOutput;

    // Prefer direct zip_url, fallback to oss_zip_url
    return output.zip_url || output.oss_zip_url || null;
  }

  /**
   * Get sample audio URL from a completed prediction
   */
  async getSampleAudioUrl(
    prediction: ReplicatePrediction
  ): Promise<string | null> {
    if (prediction.status !== 'succeeded' || !prediction.output) {
      return null;
    }

    const output = prediction.output as ReplicateTrainingOutput;
    return output.audio_url || null;
  }

  /**
   * Download the trained model ZIP file
   */
  async downloadModel(zipUrl: string): Promise<ArrayBuffer> {
    const response = await fetch(zipUrl);

    if (!response.ok) {
      throw new Error(`Failed to download model: ${response.statusText}`);
    }

    return response.arrayBuffer();
  }

  /**
   * Calculate estimated cost based on training time
   */
  calculateCost(predictTimeSeconds: number): number {
    const COST_PER_SECOND = 0.000975;
    return predictTimeSeconds * COST_PER_SECOND;
  }

  /**
   * Get the latest version hash for the GPT-SoVITS model
   */
  private async getLatestVersion(): Promise<string> {
    const response = await fetch(
      `${REPLICATE_API_URL}/models/${GPT_SOVITS_MODEL}`,
      {
        headers: {
          'Authorization': `Bearer ${this.apiToken}`,
        },
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get model info: ${error}`);
    }

    const model = await response.json();
    return model.latest_version?.id || model.default_example?.version;
  }

  /**
   * List recent predictions (for debugging/admin)
   */
  async listPredictions(
    cursor?: string
  ): Promise<{ results: ReplicatePrediction[]; next?: string }> {
    const url = cursor
      ? `${REPLICATE_API_URL}/predictions?cursor=${cursor}`
      : `${REPLICATE_API_URL}/predictions`;

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${this.apiToken}`,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to list predictions: ${error}`);
    }

    return response.json();
  }
}

// Singleton instance
let replicateClient: ReplicateClient | null = null;

export function getReplicateClient(): ReplicateClient {
  if (!replicateClient) {
    replicateClient = new ReplicateClient();
  }
  return replicateClient;
}
