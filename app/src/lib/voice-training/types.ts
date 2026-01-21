/**
 * Voice Training Types
 * Types for the $49 voice training feature using GPT-SoVITS via Replicate
 *
 * Created: browneyes13 session - Jan 2026
 */

export interface VoiceTrainingRequest {
  userId: string;
  audioUrl: string; // URL to uploaded audio file (R2)
  voiceName: string;
  metadata?: {
    description?: string;
    gender?: 'male' | 'female' | 'neutral';
    ageRange?: 'child' | 'young' | 'adult' | 'senior';
    accent?: string;
    language?: string;
  };
}

export interface VoiceTrainingJob {
  id: string;
  userId: string;
  status: VoiceTrainingStatus;
  voiceName: string;
  audioUrl: string;
  replicateId?: string;
  modelZipUrl?: string;
  sampleAudioUrl?: string;
  error?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  costCents?: number; // Cost in cents (e.g., 150 = $1.50)
  metadata?: VoiceTrainingRequest['metadata'];
}

export type VoiceTrainingStatus =
  | 'pending'      // Waiting to start
  | 'uploading'    // Audio being uploaded
  | 'transcribing' // Whisper transcription in progress
  | 'training'     // GPT-SoVITS training in progress
  | 'processing'   // Post-processing
  | 'completed'    // Training done, model ready
  | 'failed'       // Training failed
  | 'cancelled';   // User cancelled

export interface ReplicateTrainingInput {
  audio_or_video_url: string;
  aliyun_oss_configure?: string; // JSON config for OSS upload
}

export interface ReplicateTrainingOutput {
  audio_url: string;      // Sample audio from trained voice
  zip_url?: string;       // Trained model ZIP file
  oss_zip_url?: string;   // OSS-hosted ZIP
}

export interface ReplicatePrediction {
  id: string;
  status: 'starting' | 'processing' | 'succeeded' | 'canceled' | 'failed';
  input: ReplicateTrainingInput;
  output?: ReplicateTrainingOutput;
  error?: string;
  logs?: string;
  created_at: string;
  started_at?: string;
  completed_at?: string;
  metrics?: {
    predict_time?: number;
  };
  urls: {
    get: string;
    cancel: string;
  };
}

export interface TrainedVoiceModel {
  id: string;
  userId: string;
  voiceName: string;
  modelUrl: string;      // R2 URL to stored model ZIP
  sampleUrl: string;     // R2 URL to sample audio
  fileSize: number;      // Size in bytes
  createdAt: Date;
  metadata?: VoiceTrainingRequest['metadata'];
}

export interface VoiceTrainingProgress {
  jobId: string;
  status: VoiceTrainingStatus;
  progress: number;      // 0-100
  message: string;
  logs?: string[];
}

// Webhook payload from Replicate
export interface ReplicateWebhook {
  id: string;
  status: ReplicatePrediction['status'];
  output?: ReplicateTrainingOutput;
  error?: string;
  completed_at?: string;
  metrics?: {
    predict_time?: number;
  };
}
