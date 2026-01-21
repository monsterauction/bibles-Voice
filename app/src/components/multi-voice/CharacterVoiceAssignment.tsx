'use client';

/**
 * Character Voice Assignment UI
 * Allows users to assign different voices to characters and narrator
 *
 * Created: browneyes17 session - Jan 2026
 */

import React, { useState, useCallback } from 'react';
import Image from 'next/image';
import { useTheme } from '@/lib/theme';
import { usePaper } from '@/lib/paper';
import { useTypography } from '@/lib/typography';
import { getVoicesForTier, getVoiceInfo, type VoiceInfo } from '@/lib/tts/piper';
import type { VoiceAssignment } from '@/lib/multi-voice/character-voice-assigner';
import type { CharacterInfo } from '@/lib/multi-voice/context-scanner';

interface CharacterVoiceAssignmentProps {
  /** Map of character names to their info */
  characters: Map<string, CharacterInfo>;
  /** Current voice assignments */
  assignments: Map<string, VoiceAssignment>;
  /** Narrator voice ID */
  narratorVoice: string;
  /** Whether user is Pro */
  isPro: boolean;
  /** Callback when voice assignment changes */
  onVoiceChange: (characterName: string, voiceId: string) => void;
  /** Callback when narrator voice changes */
  onNarratorVoiceChange: (voiceId: string) => void;
  /** Callback to preview a voice */
  onPreviewVoice: (text: string, voiceId: string) => void;
  /** Close handler */
  onClose: () => void;
  /** Loading state during preview */
  isPreviewLoading?: boolean;
}

export function CharacterVoiceAssignment({
  characters,
  assignments,
  narratorVoice,
  isPro,
  onVoiceChange,
  onNarratorVoiceChange,
  onPreviewVoice,
  onClose,
  isPreviewLoading = false,
}: CharacterVoiceAssignmentProps) {
  const { theme } = useTheme();
  const { paper, getPaperStyle } = usePaper();
  const { bodyFont, headingFont, fontSize } = useTypography();

  // Get available voices for user's tier
  const availableVoices = getVoicesForTier(isPro);

  // Track which voice is being previewed
  const [previewingVoice, setPreviewingVoice] = useState<string | null>(null);

  // Handle voice preview
  const handlePreview = useCallback((voiceId: string, characterName: string) => {
    setPreviewingVoice(voiceId);
    const previewText = characterName === 'Narrator'
      ? "The story began on a dark and stormy night."
      : `Hello, my name is ${characterName}. Nice to meet you.`;
    onPreviewVoice(previewText, voiceId);
    // Reset preview state after a delay
    setTimeout(() => setPreviewingVoice(null), 3000);
  }, [onPreviewVoice]);

  // Group voices by language
  const voicesByLanguage: Record<string, VoiceInfo[]> = {};
  availableVoices.forEach(voice => {
    if (!voicesByLanguage[voice.language]) {
      voicesByLanguage[voice.language] = [];
    }
    voicesByLanguage[voice.language].push(voice);
  });

  // Convert Map to array for rendering
  const characterList = Array.from(characters.entries()).map(([key, info]) => ({
    key,
    info,
    assignment: assignments.get(key),
  }));

  return (
    <div className="character-voice-modal">
      <div className="modal-overlay" onClick={onClose} />

      <div className="modal-content" style={getPaperStyle()}>
        {/* Header */}
        <div className="modal-header">
          <h2 style={{ fontFamily: headingFont.family, color: theme.colors.accent }}>
            Voice Assignment
          </h2>
          <button className="close-btn" onClick={onClose}>
            <Image src="/images/icons/close.png" alt="Close" width={24} height={24} />
          </button>
        </div>

        <div className="modal-body" style={{ fontFamily: bodyFont.family }}>
          {/* Info text */}
          <p className="info-text" style={{ color: paper.css.color }}>
            Assign different voices to characters for multi-voice narration.
            {!isPro && (
              <span className="pro-hint"> Upgrade to Pro for more voice options.</span>
            )}
          </p>

          {/* Narrator Voice */}
          <div className="voice-section">
            <h3 style={{ color: theme.colors.accent }}>Narrator</h3>
            <VoiceRow
              characterName="Narrator"
              voiceId={narratorVoice}
              availableVoices={availableVoices}
              voicesByLanguage={voicesByLanguage}
              onVoiceChange={(voiceId) => onNarratorVoiceChange(voiceId)}
              onPreview={(voiceId) => handlePreview(voiceId, 'Narrator')}
              isPreviewLoading={isPreviewLoading && previewingVoice === narratorVoice}
              theme={theme}
              paper={paper}
            />
          </div>

          {/* Characters */}
          {characterList.length > 0 && (
            <div className="voice-section">
              <h3 style={{ color: theme.colors.accent }}>
                Characters ({characterList.length})
              </h3>
              {characterList.map(({ key, info, assignment }) => (
                <VoiceRow
                  key={key}
                  characterName={info.name}
                  voiceId={assignment?.voiceId || narratorVoice}
                  gender={info.gender}
                  speakingCount={info.speakingCount}
                  availableVoices={availableVoices}
                  voicesByLanguage={voicesByLanguage}
                  onVoiceChange={(voiceId) => onVoiceChange(key, voiceId)}
                  onPreview={(voiceId) => handlePreview(voiceId, info.name)}
                  isPreviewLoading={isPreviewLoading && previewingVoice === assignment?.voiceId}
                  theme={theme}
                  paper={paper}
                />
              ))}
            </div>
          )}

          {characterList.length === 0 && (
            <div className="no-characters" style={{ color: paper.css.color }}>
              <p>No characters detected yet.</p>
              <p>Start reading to detect dialogue and characters.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button
            className="done-btn"
            onClick={onClose}
            style={{
              background: `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.accent}cc)`,
              color: theme.colors.primary,
            }}
          >
            Done
          </button>
        </div>
      </div>

      <style jsx>{`
        .character-voice-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }

        .modal-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
        }

        .modal-content {
          position: relative;
          width: 100%;
          max-width: 500px;
          max-height: 80vh;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          border-bottom: 1px solid ${theme.colors.border};
        }

        .modal-header h2 {
          margin: 0;
          font-size: 20px;
        }

        .close-btn {
          width: 36px;
          height: 36px;
          background: none;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background 0.2s;
        }

        .close-btn:hover {
          background: rgba(0, 0, 0, 0.1);
        }

        .modal-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px 20px;
        }

        .info-text {
          font-size: 14px;
          margin-bottom: 16px;
          opacity: 0.8;
        }

        .pro-hint {
          color: ${theme.colors.accent};
          font-weight: 500;
        }

        .voice-section {
          margin-bottom: 24px;
        }

        .voice-section h3 {
          font-size: 14px;
          font-weight: 600;
          margin: 0 0 12px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .no-characters {
          text-align: center;
          padding: 32px 16px;
          opacity: 0.6;
        }

        .no-characters p {
          margin: 4px 0;
        }

        .modal-footer {
          padding: 16px 20px;
          border-top: 1px solid ${theme.colors.border};
          display: flex;
          justify-content: flex-end;
        }

        .done-btn {
          padding: 10px 24px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .done-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        }
      `}</style>
    </div>
  );
}

// Individual voice row component
interface VoiceRowProps {
  characterName: string;
  voiceId: string;
  gender?: 'male' | 'female' | 'unknown';
  speakingCount?: number;
  availableVoices: VoiceInfo[];
  voicesByLanguage: Record<string, VoiceInfo[]>;
  onVoiceChange: (voiceId: string) => void;
  onPreview: (voiceId: string) => void;
  isPreviewLoading: boolean;
  theme: any;
  paper: any;
}

function VoiceRow({
  characterName,
  voiceId,
  gender,
  speakingCount,
  availableVoices,
  voicesByLanguage,
  onVoiceChange,
  onPreview,
  isPreviewLoading,
  theme,
  paper,
}: VoiceRowProps) {
  const currentVoice = getVoiceInfo(voiceId);

  return (
    <div className="voice-row">
      <div className="character-info">
        <span className="character-name" style={{ color: paper.css?.color || '#2a1810' }}>
          {characterName}
        </span>
        {gender && gender !== 'unknown' && (
          <span className="gender-badge" style={{ color: theme.colors.textMuted }}>
            {gender === 'male' ? '(M)' : '(F)'}
          </span>
        )}
        {speakingCount !== undefined && speakingCount > 0 && (
          <span className="speaking-count" style={{ color: theme.colors.textMuted }}>
            {speakingCount} line{speakingCount !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div className="voice-controls">
        <select
          value={voiceId}
          onChange={(e) => onVoiceChange(e.target.value)}
          className="voice-select"
          style={{
            background: theme.colors.surface,
            color: paper.css?.color || theme.colors.text,
            borderColor: theme.colors.border,
          }}
        >
          {Object.entries(voicesByLanguage).map(([language, voices]) => (
            <optgroup key={language} label={language}>
              {voices.map(voice => (
                <option key={voice.id} value={voice.id}>
                  {voice.name} ({voice.quality}) {voice.gender === 'female' ? 'F' : 'M'}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        <button
          className="preview-btn"
          onClick={() => onPreview(voiceId)}
          disabled={isPreviewLoading}
          title="Preview voice"
          style={{
            borderColor: theme.colors.accent,
            color: theme.colors.accent,
          }}
        >
          {isPreviewLoading ? (
            <span className="loading-spinner" />
          ) : (
            <Image src="/images/icons/play.png" alt="Preview" width={16} height={16} />
          )}
        </button>
      </div>

      <style jsx>{`
        .voice-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px;
          margin-bottom: 8px;
          background: rgba(0, 0, 0, 0.05);
          border-radius: 8px;
        }

        .character-info {
          display: flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          min-width: 0;
        }

        .character-name {
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .gender-badge {
          font-size: 12px;
          opacity: 0.7;
        }

        .speaking-count {
          font-size: 11px;
          opacity: 0.6;
        }

        .voice-controls {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .voice-select {
          padding: 6px 8px;
          border-radius: 6px;
          border: 1px solid;
          font-size: 13px;
          cursor: pointer;
          min-width: 120px;
          max-width: 180px;
        }

        .voice-select:focus {
          outline: none;
          border-color: ${theme.colors.accent};
        }

        .preview-btn {
          width: 32px;
          height: 32px;
          background: transparent;
          border: 1px solid;
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s, transform 0.2s;
        }

        .preview-btn:hover:not(:disabled) {
          background: ${theme.colors.accent}22;
          transform: scale(1.05);
        }

        .preview-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .loading-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid ${theme.colors.accent}33;
          border-top-color: ${theme.colors.accent};
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 480px) {
          .voice-row {
            flex-direction: column;
            align-items: flex-start;
          }

          .voice-controls {
            width: 100%;
          }

          .voice-select {
            flex: 1;
            max-width: none;
          }
        }
      `}</style>
    </div>
  );
}

export default CharacterVoiceAssignment;
