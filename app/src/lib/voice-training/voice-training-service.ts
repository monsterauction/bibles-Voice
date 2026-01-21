/**
 * Voice Training Service
 * Orchestrates the full $49 voice training workflow
 *
 * Flow:
 * 1. User uploads audio samples → R2
 * 2. (Optional) Fireworks Whisper transcribes audio
 * 3. Replicate GPT-SoVITS trains voice model
 * 4. Download trained model → Store in R2
 * 5. User can download their voice model
 *
 * Created: browneyes13 session - Jan 2026
 */

import { getReplicateClient, ReplicateClient } from './replicate-client';
import {
  VoiceTrainingJob,
  VoiceTrainingRequest,
  VoiceTrainingStatus,
  VoiceTrainingProgress,
  TrainedVoiceModel,
  ReplicatePrediction,
} from './types';
import { uploadToR2, getPublicUrl } from '@/lib/r2/client';

// In-memory job storage (replace with database in production)
const jobs = new Map<string, VoiceTrainingJob>();

export class VoiceTrainingService {
  private replicate: ReplicateClient;

  constructor() {
    this.replicate = getReplicateClient();
  }

  /**
   * Start a new voice training job
   */
  async startTraining(request: VoiceTrainingRequest): Promise<VoiceTrainingJob> {
    const jobId = this.generateJobId();

    // Create job record
    const job: VoiceTrainingJob = {
      id: jobId,
      userId: request.userId,
      status: 'pending',
      voiceName: request.voiceName,
      audioUrl: request.audioUrl,
      createdAt: new Date(),
      metadata: request.metadata,
    };

    jobs.set(jobId, job);

    try {
      // Update status to training
      job.status = 'training';
      job.startedAt = new Date();

      // Start Replicate training
      // Use webhook for production, or poll for development
      const webhookUrl = process.env.VOICE_TRAINING_WEBHOOK_URL;
      const prediction = await this.replicate.startTraining(
        request.audioUrl,
        webhookUrl
      );

      job.replicateId = prediction.id;
      jobs.set(jobId, job);

      // If no webhook, start polling in background
      if (!webhookUrl) {
        this.pollForCompletion(jobId, prediction.id);
      }

      return job;
    } catch (error) {
      job.status = 'failed';
      job.error = error instanceof Error ? error.message : 'Unknown error';
      jobs.set(jobId, job);
      throw error;
    }
  }

  /**
   * Poll Replicate for training completion (background)
   */
  private async pollForCompletion(jobId: string, predictionId: string) {
    try {
      const prediction = await this.replicate.waitForCompletion(predictionId, {
        pollInterval: 10000, // Check every 10 seconds
        timeout: 60 * 60 * 1000, // 1 hour max
        onProgress: (pred) => {
          this.updateJobFromPrediction(jobId, pred);
        },
      });

      await this.handleTrainingComplete(jobId, prediction);
    } catch (error) {
      const job = jobs.get(jobId);
      if (job) {
        job.status = 'failed';
        job.error = error instanceof Error ? error.message : 'Training failed';
        jobs.set(jobId, job);
      }
    }
  }

  /**
   * Handle webhook from Replicate when training completes
   */
  async handleWebhook(
    predictionId: string,
    status: string,
    output?: any,
    error?: string,
    metrics?: { predict_time?: number }
  ): Promise<void> {
    // Find job by replicate ID
    let targetJob: VoiceTrainingJob | undefined;
    for (const [, job] of jobs) {
      if (job.replicateId === predictionId) {
        targetJob = job;
        break;
      }
    }

    if (!targetJob) {
      console.error(`No job found for prediction ${predictionId}`);
      return;
    }

    if (status === 'succeeded' && output) {
      targetJob.status = 'processing';
      targetJob.modelZipUrl = output.zip_url || output.oss_zip_url;
      targetJob.sampleAudioUrl = output.audio_url;
      targetJob.completedAt = new Date();

      if (metrics?.predict_time) {
        targetJob.costCents = Math.round(
          this.replicate.calculateCost(metrics.predict_time) * 100
        );
      }

      // Download and store model in R2
      await this.storeTrainedModel(targetJob);

      targetJob.status = 'completed';
    } else if (status === 'failed') {
      targetJob.status = 'failed';
      targetJob.error = error || 'Training failed';
    } else if (status === 'canceled') {
      targetJob.status = 'cancelled';
    }

    jobs.set(targetJob.id, targetJob);
  }

  /**
   * Handle training completion
   */
  private async handleTrainingComplete(
    jobId: string,
    prediction: ReplicatePrediction
  ) {
    const job = jobs.get(jobId);
    if (!job) return;

    job.status = 'processing';

    // Get URLs from prediction output
    const modelUrl = await this.replicate.getTrainedModelUrl(prediction);
    const sampleUrl = await this.replicate.getSampleAudioUrl(prediction);

    job.modelZipUrl = modelUrl || undefined;
    job.sampleAudioUrl = sampleUrl || undefined;
    job.completedAt = new Date();

    // Calculate cost
    if (prediction.metrics?.predict_time) {
      job.costCents = Math.round(
        this.replicate.calculateCost(prediction.metrics.predict_time) * 100
      );
    }

    // Store model in R2 for permanent storage
    if (modelUrl) {
      await this.storeTrainedModel(job);
    }

    job.status = 'completed';
    jobs.set(jobId, job);
  }

  /**
   * Download trained model from Replicate and store in R2
   */
  private async storeTrainedModel(job: VoiceTrainingJob): Promise<void> {
    if (!job.modelZipUrl) {
      console.warn(`No model URL for job ${job.id}`);
      return;
    }

    try {
      // Download the model ZIP from Replicate
      const modelData = await this.replicate.downloadModel(job.modelZipUrl);

      // Upload to R2 storage for permanent hosting
      const r2Key = `voice-models/${job.userId}/${job.id}/model.zip`;
      const publicUrl = await uploadToR2(
        Buffer.from(modelData),
        r2Key,
        'application/zip'
      );

      // Update job with permanent R2 URL
      job.modelZipUrl = publicUrl;

      // Also upload the sample audio if available
      if (job.sampleAudioUrl) {
        try {
          const sampleResponse = await fetch(job.sampleAudioUrl);
          if (sampleResponse.ok) {
            const sampleData = await sampleResponse.arrayBuffer();
            const sampleKey = `voice-models/${job.userId}/${job.id}/sample.wav`;
            const samplePublicUrl = await uploadToR2(
              Buffer.from(sampleData),
              sampleKey,
              'audio/wav'
            );
            job.sampleAudioUrl = samplePublicUrl;
          }
        } catch (sampleError) {
          console.warn(`Failed to store sample audio for job ${job.id}:`, sampleError);
          // Keep original sample URL
        }
      }

      console.log(`Model stored in R2 for job ${job.id}, size: ${modelData.byteLength} bytes`);
    } catch (error) {
      console.error(`Failed to store model for job ${job.id}:`, error);
      // Don't fail the job - the Replicate URL is still valid temporarily
    }
  }

  /**
   * Update job status from prediction
   */
  private updateJobFromPrediction(jobId: string, prediction: ReplicatePrediction) {
    const job = jobs.get(jobId);
    if (!job) return;

    // Map Replicate status to our status
    const statusMap: Record<string, VoiceTrainingStatus> = {
      'starting': 'training',
      'processing': 'training',
      'succeeded': 'processing',
      'failed': 'failed',
      'canceled': 'cancelled',
    };

    job.status = statusMap[prediction.status] || job.status;
    jobs.set(jobId, job);
  }

  /**
   * Get job by ID
   */
  getJob(jobId: string): VoiceTrainingJob | undefined {
    return jobs.get(jobId);
  }

  /**
   * Get jobs for a user
   */
  getUserJobs(userId: string): VoiceTrainingJob[] {
    const userJobs: VoiceTrainingJob[] = [];
    for (const [, job] of jobs) {
      if (job.userId === userId) {
        userJobs.push(job);
      }
    }
    return userJobs.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  /**
   * Get training progress
   */
  async getProgress(jobId: string): Promise<VoiceTrainingProgress | null> {
    const job = jobs.get(jobId);
    if (!job) return null;

    const progressMap: Record<VoiceTrainingStatus, number> = {
      'pending': 0,
      'uploading': 10,
      'transcribing': 20,
      'training': 50,
      'processing': 90,
      'completed': 100,
      'failed': 0,
      'cancelled': 0,
    };

    const messageMap: Record<VoiceTrainingStatus, string> = {
      'pending': 'Waiting to start...',
      'uploading': 'Uploading audio samples...',
      'transcribing': 'Transcribing audio...',
      'training': 'Training voice model (this may take 15-30 minutes)...',
      'processing': 'Processing trained model...',
      'completed': 'Voice training complete!',
      'failed': `Training failed: ${job.error || 'Unknown error'}`,
      'cancelled': 'Training was cancelled',
    };

    // Get logs from Replicate if available
    let logs: string[] | undefined;
    if (job.replicateId && job.status === 'training') {
      try {
        const prediction = await this.replicate.getTrainingStatus(job.replicateId);
        if (prediction.logs) {
          logs = prediction.logs.split('\n').filter(Boolean);
        }
      } catch {
        // Ignore errors getting logs
      }
    }

    return {
      jobId,
      status: job.status,
      progress: progressMap[job.status],
      message: messageMap[job.status],
      logs,
    };
  }

  /**
   * Cancel a training job
   */
  async cancelJob(jobId: string): Promise<boolean> {
    const job = jobs.get(jobId);
    if (!job) return false;

    if (job.replicateId && ['pending', 'training'].includes(job.status)) {
      try {
        await this.replicate.cancelTraining(job.replicateId);
      } catch {
        // May already be completed
      }
    }

    job.status = 'cancelled';
    jobs.set(jobId, job);
    return true;
  }

  /**
   * Get user's trained voice models
   */
  getTrainedModels(userId: string): TrainedVoiceModel[] {
    const models: TrainedVoiceModel[] = [];

    for (const [, job] of jobs) {
      if (job.userId === userId && job.status === 'completed' && job.modelZipUrl) {
        models.push({
          id: job.id,
          userId: job.userId,
          voiceName: job.voiceName,
          modelUrl: job.modelZipUrl,
          sampleUrl: job.sampleAudioUrl || '',
          fileSize: 0, // Would be populated from actual download
          createdAt: job.completedAt || job.createdAt,
          metadata: job.metadata,
        });
      }
    }

    return models;
  }

  private generateJobId(): string {
    return `vt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Singleton instance
let voiceTrainingService: VoiceTrainingService | null = null;

export function getVoiceTrainingService(): VoiceTrainingService {
  if (!voiceTrainingService) {
    voiceTrainingService = new VoiceTrainingService();
  }
  return voiceTrainingService;
}
