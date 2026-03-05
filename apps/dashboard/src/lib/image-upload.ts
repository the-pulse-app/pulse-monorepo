const MB = 1024 * 1024;

export const UPLOAD_MAX_BYTES_BACKEND = 5 * MB;
export const UPLOAD_TARGET_BYTES_CLIENT = 4.5 * MB;
export const UPLOAD_MAX_LONG_EDGE = 2048;

const MIN_LONG_EDGE = 480;
const QUALITY_STEPS = [0.92, 0.86, 0.8, 0.74, 0.68, 0.62, 0.56, 0.5];

interface NormalizeImageOptions {
  fileName?: string;
  targetMime?: string;
  targetMaxBytes?: number;
  maxLongEdge?: number;
}

function isImageMime(mime: string) {
  return mime.startsWith('image/');
}

function ensureJpegFilename(fileName = 'image.jpg') {
  const sanitized = fileName.trim() || 'image.jpg';
  return sanitized.replace(/\.[a-z0-9]+$/i, '.jpg');
}

function readImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen seleccionada.'));
    };
    img.src = url;
  });
}

function getTargetDimensions(
  width: number,
  height: number,
  maxLongEdge: number,
): { width: number; height: number } {
  const longEdge = Math.max(width, height);
  if (longEdge <= maxLongEdge) {
    return { width, height };
  }

  const ratio = maxLongEdge / longEdge;
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('No se pudo procesar la imagen.'));
          return;
        }
        resolve(blob);
      },
      mime,
      quality,
    );
  });
}

function drawImageToCanvas(
  image: CanvasImageSource,
  width: number,
  height: number,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('No se pudo inicializar el procesamiento de imagen.');
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.clearRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  return canvas;
}

export async function normalizeImageForUpload(
  input: Blob | File,
  options: NormalizeImageOptions = {},
): Promise<File> {
  const {
    targetMime = 'image/jpeg',
    targetMaxBytes = UPLOAD_TARGET_BYTES_CLIENT,
    maxLongEdge = UPLOAD_MAX_LONG_EDGE,
    fileName,
  } = options;

  if (!isImageMime(input.type || '')) {
    throw new Error('Solo se permiten archivos de imagen.');
  }

  const image = await readImage(input);
  let { width, height } = getTargetDimensions(
    image.naturalWidth,
    image.naturalHeight,
    maxLongEdge,
  );
  let bestBlob: Blob | null = null;

  while (Math.max(width, height) >= MIN_LONG_EDGE) {
    const canvas = drawImageToCanvas(image, width, height);

    for (const quality of QUALITY_STEPS) {
      const candidate = await canvasToBlob(canvas, targetMime, quality);
      bestBlob = candidate;

      if (candidate.size <= targetMaxBytes) {
        return new File([candidate], ensureJpegFilename(fileName), {
          type: targetMime,
        });
      }
    }

    width = Math.max(MIN_LONG_EDGE, Math.round(width * 0.85));
    height = Math.max(MIN_LONG_EDGE, Math.round(height * 0.85));
  }

  if (bestBlob && bestBlob.size <= targetMaxBytes) {
    return new File([bestBlob], ensureJpegFilename(fileName), {
      type: targetMime,
    });
  }

  throw new Error('se optimizo la imagen pero aun supera el limite');
}

export async function urlToFile(url: string, fileName = 'image.jpg') {
  const response = await fetch(url);
  const blob = await response.blob();
  return new File([blob], ensureJpegFilename(fileName), { type: blob.type });
}

export function getImageUploadErrorMessage(error: unknown) {
  const message =
    error instanceof Error ? error.message.toLowerCase() : String(error);

  if (message.includes('se optimizo la imagen pero aun supera el limite')) {
    return 'Se optimizo la imagen pero aun supera el limite permitido.';
  }
  if (message.includes('file too large') || message.includes('payload too')) {
    return 'El archivo supera el limite permitido por el servidor.';
  }
  if (message.includes('solo se permiten archivos de imagen')) {
    return 'Solo se permiten archivos de imagen.';
  }

  return 'No se pudo procesar la imagen.';
}
