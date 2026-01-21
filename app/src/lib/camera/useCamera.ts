/**
 * React hook for camera functionality
 */

import { useState, useCallback } from 'react';
import {
  captureImage,
  captureMultipleImages,
  capturedImageToFile,
  revokeImageUrl,
  isNativeCameraAvailable,
  CapturedImage,
  CameraOptions,
} from './index';

export interface UseCameraState {
  isCapturing: boolean;
  lastImage: CapturedImage | null;
  images: CapturedImage[];
  error: string | null;
  isNative: boolean;
}

export interface UseCameraActions {
  capture: (options?: CameraOptions) => Promise<CapturedImage | null>;
  captureMultiple: (count: number, options?: CameraOptions) => Promise<CapturedImage[]>;
  toFile: (image: CapturedImage, filename?: string) => File | null;
  clear: () => void;
  revokeUrl: (webPath: string) => void;
}

export function useCamera(): [UseCameraState, UseCameraActions] {
  const [isCapturing, setIsCapturing] = useState(false);
  const [lastImage, setLastImage] = useState<CapturedImage | null>(null);
  const [images, setImages] = useState<CapturedImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  const isNative = isNativeCameraAvailable();

  const capture = useCallback(async (options: CameraOptions = {}): Promise<CapturedImage | null> => {
    setIsCapturing(true);
    setError(null);

    try {
      const image = await captureImage(options);

      if (image) {
        setLastImage(image);
        setImages((prev) => [...prev, image]);
      }

      return image;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to capture image';
      setError(errorMessage);
      return null;
    } finally {
      setIsCapturing(false);
    }
  }, []);

  const captureMultiple = useCallback(async (
    count: number,
    options: CameraOptions = {}
  ): Promise<CapturedImage[]> => {
    setIsCapturing(true);
    setError(null);

    try {
      const capturedImages = await captureMultipleImages(count, options);

      if (capturedImages.length > 0) {
        setLastImage(capturedImages[capturedImages.length - 1]);
        setImages((prev) => [...prev, ...capturedImages]);
      }

      return capturedImages;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to capture images';
      setError(errorMessage);
      return [];
    } finally {
      setIsCapturing(false);
    }
  }, []);

  const toFile = useCallback((image: CapturedImage, filename?: string): File | null => {
    return capturedImageToFile(image, filename);
  }, []);

  const clear = useCallback(() => {
    // Revoke all blob URLs
    images.forEach((img) => {
      if (img.webPath) {
        revokeImageUrl(img.webPath);
      }
    });

    setLastImage(null);
    setImages([]);
    setError(null);
  }, [images]);

  const revokeUrl = useCallback((webPath: string) => {
    revokeImageUrl(webPath);
  }, []);

  return [
    { isCapturing, lastImage, images, error, isNative },
    { capture, captureMultiple, toFile, clear, revokeUrl },
  ];
}

export default useCamera;
