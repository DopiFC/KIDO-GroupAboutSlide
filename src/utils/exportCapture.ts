import { getFontEmbedCSS, toJpeg, toPng } from 'html-to-image';
import type { SlideTheme } from '../types/presentation';

export const EXPORT_STAGE_WIDTH = 1280;
export const EXPORT_STAGE_HEIGHT = 720;
export const EXPORT_PIXEL_RATIO = 2;

const FALLBACK_PLACEHOLDER_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2A1810"/>
        <stop offset="55%" stop-color="#C8102E"/>
        <stop offset="100%" stop-color="#D99B26"/>
      </linearGradient>
    </defs>
    <rect width="800" height="500" fill="url(#g)"/>
    <rect x="330" y="198" width="140" height="54" rx="12" fill="#C8102E"/>
    <rect x="330" y="258" width="140" height="6" rx="3" fill="#D99B26"/>
    <text x="400" y="233" fill="#FFFFFF" font-family="Arial, sans-serif" font-size="24" font-weight="800" letter-spacing="3" text-anchor="middle">KIDO</text>
    <text x="400" y="295" fill="#FFFDF9" font-family="Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="2" text-anchor="middle">TẬP ĐOÀN KIDO · NGÀNH HÀNG BÁNH</text>
  </svg>`
)}`;

export function getSlideExportBackground(theme: SlideTheme): string {
  if (theme === 'dark') return '#2A1810';
  if (theme === 'muted') return '#FAF6F0';
  return '#FFFFFF';
}

/**
 * Loads an image with CORS anonymous enabled and flattens it (including GIF first frame)
 * onto an off-screen HTMLCanvasElement so export capture is 100% immune to CORS taint or blank GIF frames.
 */
async function flattenImageToDataUrl(src: string): Promise<string> {
  if (!src) return FALLBACK_PLACEHOLDER_SVG;
  if (src.startsWith('data:image/svg+xml')) return src;

  // Rasterize GIF/WebP/PNG/JPEG via Image + Canvas so animated GIFs freeze cleanly at frame 0
  return new Promise<string>((resolve) => {
    const img = new Image();
    const isSameOriginOrData =
      src.startsWith('data:') ||
      src.startsWith('blob:') ||
      src.startsWith('/') ||
      src.startsWith('./') ||
      src.startsWith('../') ||
      (typeof window !== 'undefined' && src.startsWith(window.location.origin));

    if (!isSameOriginOrData) {
      img.crossOrigin = 'anonymous';
    }

    const timer = window.setTimeout(() => resolve(FALLBACK_PLACEHOLDER_SVG), 3500);

    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const w = Math.max(1, img.naturalWidth || img.width || 640);
        const h = Math.max(1, img.naturalHeight || img.height || 360);
        // Clamp huge images to keep PDF/PPTX export crisp & memory-safe
        const maxSide = 1920;
        const scale = Math.min(1, maxSide / Math.max(w, h));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src.startsWith('data:image/') ? src : FALLBACK_PLACEHOLDER_SVG);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        // toDataURL throws SecurityError if tainted by missing CORS headers -> caught below
        const pngData = canvas.toDataURL('image/png');
        resolve(pngData);
      } catch {
        resolve(src.startsWith('data:image/') ? src : FALLBACK_PLACEHOLDER_SVG);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(FALLBACK_PLACEHOLDER_SVG);
    };

    img.src = src;
  });
}

/**
 * Waits for Vietnamese web fonts (Be Vietnam Pro, Plus Jakarta Sans, JetBrains Mono)
 * and flattens all images/GIFs inside the capture node before snapshotting.
 */
export async function prepareNodeForExportCapture(node: HTMLElement): Promise<() => void> {
  // 1. Wait for all web fonts to finish loading so Vietnamese diacritics render crisply
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => window.setTimeout(resolve, 4000)),
      ]);
    } catch {
      // ignore font loading failures
    }
  }

  // 2. Flatten every <img> (including GIFs and external URLs) onto canvas with CORS fallback
  const images = Array.from(node.querySelectorAll('img'));
  const restoreCallbacks: Array<() => void> = [];

  await Promise.all(
    images.map(async (img) => {
      const originalSrc = img.getAttribute('src') ?? '';
      if (!originalSrc) return;
      const isGifOrExternal =
        /\.gif(\?|$)/i.test(originalSrc) ||
        originalSrc.startsWith('data:image/gif') ||
        /^https?:\/\//i.test(originalSrc);

      if (isGifOrExternal || !img.complete || img.naturalWidth === 0) {
        const safeDataUrl = await flattenImageToDataUrl(originalSrc);
        if (safeDataUrl && safeDataUrl !== originalSrc) {
          img.setAttribute('src', safeDataUrl);
          restoreCallbacks.push(() => img.setAttribute('src', originalSrc));
        }
      }

      if (!img.complete || img.naturalWidth === 0) {
        await new Promise<void>((resolve) => {
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          window.setTimeout(done, 1500);
        });
      }
    })
  );

  // 3. Let layout & SVG paints settle for two frames
  await new Promise<void>((resolve) =>
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
  );

  return () => {
    for (const restore of restoreCallbacks) {
      try {
        restore();
      } catch {
        // ignore detached node errors
      }
    }
  };
}

export interface FontCssCache {
  css: string | null;
  skipFonts: boolean;
  initialized: boolean;
}

export function createFontCssCache(): FontCssCache {
  return { css: null, skipFonts: false, initialized: false };
}

export async function captureElementToDataUrl(
  node: HTMLElement,
  options: {
    width?: number;
    height?: number;
    pixelRatio?: number;
    format?: 'png' | 'jpeg';
    quality?: number;
    backgroundColor?: string;
    fontCache?: FontCssCache;
  } = {}
): Promise<string> {
  const {
    width = EXPORT_STAGE_WIDTH,
    height = EXPORT_STAGE_HEIGHT,
    pixelRatio = EXPORT_PIXEL_RATIO,
    format = 'png',
    quality = 0.94,
    backgroundColor = '#FFFFFF',
    fontCache,
  } = options;

  const restoreImages = await prepareNodeForExportCapture(node);

  try {
    if (fontCache && !fontCache.initialized) {
      fontCache.initialized = true;
      try {
        fontCache.css = await Promise.race([
          getFontEmbedCSS(node),
          new Promise<string>((_, reject) =>
            window.setTimeout(() => reject(new Error('font-embed-timeout')), 4500)
          ),
        ]);
      } catch {
        fontCache.skipFonts = true;
      }
    }

    const commonOpts = {
      width,
      height,
      pixelRatio,
      quality,
      cacheBust: false,
      backgroundColor,
      imagePlaceholder: FALLBACK_PLACEHOLDER_SVG,
    };

    const renderer = format === 'jpeg' ? toJpeg : toPng;

    try {
      return await renderer(
        node,
        fontCache?.skipFonts
          ? { ...commonOpts, skipFonts: true }
          : { ...commonOpts, fontEmbedCSS: fontCache?.css ?? undefined }
      );
    } catch {
      if (fontCache) fontCache.skipFonts = true;
      return await renderer(node, { ...commonOpts, skipFonts: true });
    }
  } finally {
    restoreImages();
  }
}
