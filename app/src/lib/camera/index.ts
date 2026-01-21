/**
 * Camera utility for capturing images
 * Uses Capacitor Camera plugin when available (native apps)
 * Falls back to file input for web browsers
 */

import { Camera, CameraResultType, CameraSource, Photo } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

export interface CapturedImage {
  webPath?: string;
  base64Data?: string;
  format: string;
  blob?: Blob;
}

export interface CameraOptions {
  quality?: number; // 0-100
  allowEditing?: boolean;
  source?: 'camera' | 'gallery' | 'prompt';
  width?: number;
  height?: number;
}

/**
 * Check if native camera is available
 */
export function isNativeCameraAvailable(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Capture an image using native camera or file input
 */
export async function captureImage(options: CameraOptions = {}): Promise<CapturedImage | null> {
  const {
    quality = 90,
    allowEditing = false,
    source = 'camera',
    width,
    height,
  } = options;

  if (isNativeCameraAvailable()) {
    return captureWithNativeCamera({
      quality,
      allowEditing,
      source,
      width,
      height,
    });
  }

  // Fall back to web file input
  return captureWithFileInput(source === 'gallery' ? false : true);
}

/**
 * Capture image using Capacitor Camera plugin
 */
async function captureWithNativeCamera(options: CameraOptions): Promise<CapturedImage | null> {
  const {
    quality = 90,
    allowEditing = false,
    source = 'camera',
    width,
    height,
  } = options;

  try {
    // Request camera permissions
    const permStatus = await Camera.checkPermissions();

    if (permStatus.camera === 'denied' || permStatus.photos === 'denied') {
      const newPermStatus = await Camera.requestPermissions();
      if (newPermStatus.camera === 'denied') {
        throw new Error('Camera permission denied');
      }
    }

    let cameraSource: CameraSource;
    switch (source) {
      case 'gallery':
        cameraSource = CameraSource.Photos;
        break;
      case 'prompt':
        cameraSource = CameraSource.Prompt;
        break;
      default:
        cameraSource = CameraSource.Camera;
    }

    const photo: Photo = await Camera.getPhoto({
      quality,
      allowEditing,
      resultType: CameraResultType.Uri,
      source: cameraSource,
      width,
      height,
      correctOrientation: true,
      saveToGallery: false,
    });

    // If we have a web path, fetch it to get a blob
    let blob: Blob | undefined;
    if (photo.webPath) {
      const response = await fetch(photo.webPath);
      blob = await response.blob();
    }

    return {
      webPath: photo.webPath,
      base64Data: photo.base64String,
      format: photo.format,
      blob,
    };
  } catch (error) {
    console.error('Native camera error:', error);
    // If native camera fails, fall back to file input
    return captureWithFileInput(source !== 'gallery');
  }
}

/**
 * Capture image using web file input
 */
function captureWithFileInput(useCamera: boolean): Promise<CapturedImage | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';

    if (useCamera) {
      input.setAttribute('capture', 'environment');
    }

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) {
        resolve(null);
        return;
      }

      const webPath = URL.createObjectURL(file);
      const format = file.type.split('/')[1] || 'jpeg';

      resolve({
        webPath,
        format,
        blob: file,
      });
    };

    input.oncancel = () => {
      resolve(null);
    };

    input.click();
  });
}

/**
 * Capture multiple images
 */
export async function captureMultipleImages(
  count: number,
  options: CameraOptions = {}
): Promise<CapturedImage[]> {
  const images: CapturedImage[] = [];

  for (let i = 0; i < count; i++) {
    const image = await captureImage(options);
    if (image) {
      images.push(image);
    }
  }

  return images;
}

/**
 * Convert captured image to File for OCR processing
 */
export function capturedImageToFile(image: CapturedImage, filename?: string): File | null {
  if (!image.blob) {
    return null;
  }

  const name = filename || `capture_${Date.now()}.${image.format}`;
  return new File([image.blob], name, { type: `image/${image.format}` });
}

/**
 * Cleanup captured image URL
 */
export function revokeImageUrl(webPath: string): void {
  if (webPath.startsWith('blob:')) {
    URL.revokeObjectURL(webPath);
  }
}
