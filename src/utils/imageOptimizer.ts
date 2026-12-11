/**
 * Client-Side Image Optimizer
 * Resizes high-resolution camera photos (e.g. 5MB-15MB phone camera captures)
 * down to crisp, web-optimized JPEG data URLs (~80KB - 180KB).
 * Prevents browser localStorage quota crashes and ensures photos persist reliably.
 */

export interface OptimizeOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0 to 1 (default 0.82)
}

export const optimizeImage = (
  fileOrDataUrl: File | string,
  options: OptimizeOptions = {}
): Promise<string> => {
  const { maxWidth = 1200, maxHeight = 1200, quality = 0.82 } = options;

  return new Promise((resolve, reject) => {
    // If input is a File, read it first
    if (fileOrDataUrl instanceof File) {
      const reader = new FileReader();
      reader.onload = () => {
        processImageSrc(reader.result as string, maxWidth, maxHeight, quality)
          .then(resolve)
          .catch(reject);
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(fileOrDataUrl);
    } else if (typeof fileOrDataUrl === 'string') {
      // If it's already a non-data URL (e.g. /src/assets/...) or tiny svg, return as-is
      if (!fileOrDataUrl.startsWith('data:image/')) {
        resolve(fileOrDataUrl);
        return;
      }
      processImageSrc(fileOrDataUrl, maxWidth, maxHeight, quality)
        .then(resolve)
        .catch(reject);
    } else {
      reject(new Error('Invalid image input'));
    }
  });
};

const processImageSrc = (
  src: string,
  maxWidth: number,
  maxHeight: number,
  quality: number
): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      let width = img.width;
      let height = img.height;

      // Calculate constrained dimensions
      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, width);
      canvas.height = Math.max(1, height);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        // Fallback to original if canvas context unavailable
        resolve(src);
        return;
      }

      // Smooth scaling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      try {
        // Use JPEG with quality for massive file size reduction
        const optimized = canvas.toDataURL('image/jpeg', quality);
        resolve(optimized);
      } catch (err) {
        console.warn('Canvas toDataURL failed, using fallback', err);
        resolve(src);
      }
    };

    img.onerror = () => {
      // If image failed to load in element, resolve original
      resolve(src);
    };

    img.src = src;
  });
};

export const optimizeImages = async (
  files: File[],
  options?: OptimizeOptions
): Promise<string[]> => {
  const promises = files.map((f) => optimizeImage(f, options));
  return Promise.all(promises);
};
