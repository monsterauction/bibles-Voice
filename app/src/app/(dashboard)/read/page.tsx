'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AppHeader } from '@/components/ui/AppHeader';
import { useDashboard } from '@/lib/dashboard/DashboardContext';

export default function ReadPage() {
  const { openMenu } = useDashboard();
  const [showHandwritingToolbar, setShowHandwritingToolbar] = useState(false);

  return (
    <div className="screen-container">
      {/* Header */}
      <AppHeader
        title="Genesis 1"
        leftIcon="menu"
        rightIcon="pen"
        onLeftClick={openMenu}
        onRightClick={() => setShowHandwritingToolbar(!showHandwritingToolbar)}
      />

      {/* Emotion indicator */}
      <div className="emotion-indicator">
        <div className="emotion-dot" />
        <span className="emotion-text">Peaceful</span>
      </div>

      {/* Reader content */}
      <div className="app-content">
        <div className="reader-content">
          <div className="reader-reference">King James Version</div>
          <div className="reader-title">The Beginning</div>
          <div className="reader-text">
            <span className="verse-num">1</span>
            <span className="karaoke-word">In</span> the beginning God created the heaven and the earth.{' '}
            <span className="verse-num">2</span>
            And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.{' '}
            <span className="verse-num">3</span>
            And God said, Let there be light: and there was light.{' '}
            <span className="verse-num">4</span>
            And God saw the light, that it was good: and God divided the light from the darkness.{' '}
            <span className="verse-num">5</span>
            And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day.{' '}
            <span className="verse-num">6</span>
            And God said, Let there be a firmament in the midst of the waters, and let it divide the waters from the waters.{' '}
            <span className="verse-num">7</span>
            And God made the firmament, and divided the waters which were under the firmament from the waters which were above the firmament: and it was so.{' '}
            <span className="verse-num">8</span>
            And God called the firmament Heaven. And the evening and the morning were the second day.{' '}
            <span className="verse-num">9</span>
            And God said, Let the waters under the heaven be gathered together unto one place, and let the dry land appear: and it was so.{' '}
            <span className="verse-num">10</span>
            And God called the dry land Earth; and the gathering together of the waters called he Seas: and God saw that it was good.
          </div>
        </div>
      </div>

      {/* Video play button */}
      <div className="reader-video-btn">
        <Image
          src="/images/icons/play.png"
          alt="Video"
          width={20}
          height={20}
          unoptimized
        />
      </div>

      {/* Handwriting toolbar */}
      {showHandwritingToolbar && (
        <div className="handwriting-toolbar">
          <button className="tool-btn active">
            <Image src="/images/icons/ChatGPT Image Jan 15, 2026, 02_40_10 PM.png" alt="Pen" width={20} height={20} unoptimized />
          </button>
          <button className="tool-btn">
            <Image src="/images/icons/ChatGPT Image Jan 15, 2026, 02_32_55 PM.png" alt="Highlighter" width={20} height={20} unoptimized />
          </button>
          <button className="tool-btn">
            <Image src="/images/icons/ChatGPT Image Jan 15, 2026, 02_35_01 PM.png" alt="Circle" width={20} height={20} unoptimized />
          </button>
          <button className="tool-btn">
            <Image src="/images/icons/ChatGPT Image Jan 15, 2026, 02_40_14 PM.png" alt="Eraser" width={20} height={20} unoptimized />
          </button>
          <button className="tool-btn">
            <Image src="/images/icons/ChatGPT Image Jan 15, 2026, 02_35_58 PM.png" alt="Export" width={20} height={20} unoptimized />
          </button>
        </div>
      )}
    </div>
  );
}
