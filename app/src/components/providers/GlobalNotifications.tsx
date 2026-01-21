'use client';

/**
 * Global Notifications Provider
 * Client component that renders global notification components
 *
 * Created: browneyes17 session - Jan 2026
 */

import dynamic from 'next/dynamic';

// Dynamic import for training status notification (uses browser APIs)
const TrainingStatusNotification = dynamic(
  () =>
    import('@/components/voice-training/TrainingStatusNotification').then(
      (mod) => mod.TrainingStatusNotification
    ),
  { ssr: false }
);

export function GlobalNotifications() {
  return (
    <>
      <TrainingStatusNotification />
    </>
  );
}

export default GlobalNotifications;
