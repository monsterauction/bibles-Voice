'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { BookCover } from '@/components/ui/BookCover';

export default function CoverPage() {
  const router = useRouter();

  const handleOpen = () => {
    router.push('/read');
  };

  return (
    <div className="cover-page">
      <BookCover onOpen={handleOpen}>
        <div className="cover-behind">
          <div className="cover-behind-text">Opening...</div>
        </div>
      </BookCover>
    </div>
  );
}
