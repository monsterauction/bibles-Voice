'use client';

/**
 * Training Status Notification
 * Shows voice training status as a floating notification across the app
 *
 * Created: browneyes17 session - Jan 2026
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

interface TrainingJob {
  voiceId: string;
  name: string;
  status: 'PENDING' | 'TRAINING' | 'PROCESSING' | 'READY' | 'COMPLETED' | 'FAILED';
  progress: number;
  message: string;
}

export function TrainingStatusNotification() {
  const { status: authStatus } = useSession();
  const [activeJob, setActiveJob] = useState<TrainingJob | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Poll for active training jobs
  useEffect(() => {
    if (authStatus !== 'authenticated' || isDismissed) return;

    const checkTrainingStatus = async () => {
      try {
        const res = await fetch('/api/voice/train');
        if (!res.ok) return;

        const data = await res.json();
        const voices = data.voices || [];

        // Find any voice that's currently training
        const trainingVoice = voices.find(
          (v: any) => v.status === 'TRAINING' || v.status === 'PROCESSING' || v.status === 'PENDING'
        );

        // Also check for recently completed
        const completedVoice = voices.find(
          (v: any) =>
            (v.status === 'READY' || v.status === 'COMPLETED') &&
            new Date(v.updatedAt || v.createdAt).getTime() > Date.now() - 5 * 60 * 1000 // Last 5 mins
        );

        if (trainingVoice) {
          // Get detailed progress
          const progressRes = await fetch(`/api/voice/train/status?voiceId=${trainingVoice.id}`);
          if (progressRes.ok) {
            const progressData = await progressRes.json();
            setActiveJob({
              voiceId: trainingVoice.id,
              name: trainingVoice.name,
              status: progressData.status || trainingVoice.status,
              progress: progressData.progress || 0,
              message: progressData.message || 'Training in progress...',
            });
          }
        } else if (completedVoice && !activeJob?.voiceId) {
          // Show completion notification briefly
          setActiveJob({
            voiceId: completedVoice.id,
            name: completedVoice.name,
            status: completedVoice.status,
            progress: 100,
            message: 'Voice training complete!',
          });
          // Auto-dismiss completion after 30 seconds
          setTimeout(() => {
            setActiveJob((current) =>
              current?.voiceId === completedVoice.id ? null : current
            );
          }, 30000);
        } else if (!trainingVoice && activeJob?.status !== 'READY' && activeJob?.status !== 'COMPLETED') {
          setActiveJob(null);
        }
      } catch (err) {
        console.error('Failed to check training status:', err);
      }
    };

    // Initial check
    checkTrainingStatus();

    // Poll every 15 seconds
    const interval = setInterval(checkTrainingStatus, 15000);

    return () => clearInterval(interval);
  }, [authStatus, isDismissed, activeJob?.voiceId, activeJob?.status]);

  // Don't render if no active job or dismissed
  if (!activeJob || isDismissed) return null;

  const isComplete = activeJob.status === 'READY' || activeJob.status === 'COMPLETED';
  const isFailed = activeJob.status === 'FAILED';

  return (
    <div
      className={`training-notification ${isMinimized ? 'minimized' : ''} ${
        isComplete ? 'complete' : isFailed ? 'failed' : ''
      }`}
    >
      {isMinimized ? (
        // Minimized view - just an icon
        <button
          className="minimized-btn"
          onClick={() => setIsMinimized(false)}
          title={`Voice training: ${activeJob.progress}%`}
        >
          {isComplete ? (
            <span className="icon-complete">✓</span>
          ) : isFailed ? (
            <span className="icon-failed">!</span>
          ) : (
            <span className="icon-training">
              <span className="spinner" />
            </span>
          )}
        </button>
      ) : (
        // Expanded view
        <div className="notification-content">
          <div className="notification-header">
            <span className="notification-title">
              {isComplete ? 'Voice Ready!' : isFailed ? 'Training Failed' : 'Voice Training'}
            </span>
            <div className="notification-actions">
              <button
                className="minimize-btn"
                onClick={() => setIsMinimized(true)}
                title="Minimize"
              >
                −
              </button>
              <button
                className="dismiss-btn"
                onClick={() => setIsDismissed(true)}
                title="Dismiss"
              >
                ×
              </button>
            </div>
          </div>

          <div className="notification-body">
            <p className="voice-name">{activeJob.name}</p>
            <p className="status-message">{activeJob.message}</p>

            {!isComplete && !isFailed && (
              <div className="progress-container">
                <div
                  className="progress-bar"
                  style={{ width: `${activeJob.progress}%` }}
                />
              </div>
            )}
          </div>

          <Link href="/settings/voice-training" className="view-details-btn">
            {isComplete ? 'Use Voice' : isFailed ? 'Try Again' : 'View Progress'}
          </Link>
        </div>
      )}

      <style jsx>{`
        .training-notification {
          position: fixed;
          bottom: 100px;
          right: 16px;
          z-index: 900;
          background: linear-gradient(135deg, #1a120b 0%, #2a1810 100%);
          border: 1px solid #8b7355;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .training-notification.complete {
          border-color: #4ade80;
        }

        .training-notification.failed {
          border-color: #f87171;
        }

        .training-notification.minimized {
          border-radius: 50%;
          padding: 0;
        }

        .minimized-btn {
          width: 48px;
          height: 48px;
          border: none;
          background: transparent;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }

        .icon-complete {
          color: #4ade80;
          font-size: 24px;
          font-weight: bold;
        }

        .icon-failed {
          color: #f87171;
          font-size: 24px;
          font-weight: bold;
        }

        .icon-training {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .spinner {
          width: 24px;
          height: 24px;
          border: 3px solid #8b7355;
          border-top-color: #c9a227;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        .notification-content {
          width: 280px;
          padding: 12px;
        }

        .notification-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
        }

        .notification-title {
          color: #c9a227;
          font-weight: 600;
          font-size: 14px;
        }

        .notification-actions {
          display: flex;
          gap: 4px;
        }

        .minimize-btn,
        .dismiss-btn {
          width: 24px;
          height: 24px;
          border: none;
          background: rgba(139, 115, 85, 0.2);
          color: #8b7355;
          border-radius: 4px;
          cursor: pointer;
          font-size: 16px;
          line-height: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s, color 0.2s;
        }

        .minimize-btn:hover,
        .dismiss-btn:hover {
          background: rgba(201, 162, 39, 0.2);
          color: #c9a227;
        }

        .notification-body {
          margin-bottom: 10px;
        }

        .voice-name {
          color: #d4c4a8;
          font-size: 13px;
          margin: 0 0 4px 0;
          font-weight: 500;
        }

        .status-message {
          color: #8b7355;
          font-size: 12px;
          margin: 0 0 8px 0;
        }

        .progress-container {
          height: 4px;
          background: #0d0907;
          border-radius: 2px;
          overflow: hidden;
        }

        .progress-bar {
          height: 100%;
          background: linear-gradient(90deg, #c9a227, #d4c4a8);
          border-radius: 2px;
          transition: width 0.3s ease;
        }

        .view-details-btn {
          display: block;
          width: 100%;
          padding: 8px;
          text-align: center;
          background: rgba(201, 162, 39, 0.15);
          color: #c9a227;
          text-decoration: none;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 500;
          transition: background 0.2s;
        }

        .view-details-btn:hover {
          background: rgba(201, 162, 39, 0.25);
        }

        @media (max-width: 480px) {
          .training-notification {
            right: 12px;
            bottom: 80px;
          }

          .notification-content {
            width: 260px;
          }
        }
      `}</style>
    </div>
  );
}

export default TrainingStatusNotification;
