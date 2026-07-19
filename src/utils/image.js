export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const AI_LIMITS = {
  maxBytes: 5 * 1024 * 1024,
  maxPixels: 1_200_000,
  maxSide: 1400,
};

export const STANDARD_LIMITS = {
  maxBytes: 20 * 1024 * 1024,
  maxPixels: 36_000_000,
  maxSide: 10000,
};

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return `${value.toFixed(index === 0 || value >= 10 ? 0 : 1)} ${units[index]}`;
}

export function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("This image appears to be corrupt or unreadable."));
    image.src = source;
  });
}

export async function inspectImageFile(file, limits = STANDARD_LIMITS) {
  if (!file) throw new Error("Choose an image to continue.");
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Use a JPG, PNG, or WebP image.");
  }
  if (file.size > limits.maxBytes) {
    throw new Error(`This file is too large. The limit is ${formatBytes(limits.maxBytes)}.`);
  }

  const url = URL.createObjectURL(file);
  try {
    const image = await loadImage(url);
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    if (!width || !height) throw new Error("The image has invalid dimensions.");
    if (Math.max(width, height) > limits.maxSide || width * height > limits.maxPixels) {
      throw new Error(
        `This image is too large to process safely. Use up to ${limits.maxSide}px on the longest side and ${Math.round(limits.maxPixels / 1_000_000)} megapixels.`,
      );
    }
    return { file, url, width, height };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

export function canvasToBlob(canvas, type = "image/png", quality = 0.9) {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Your browser could not create the output image."));
        },
        type,
        quality,
      );
    } catch {
      reject(new Error("The image could not be exported. Try a smaller file."));
    }
  });
}

export function createCanvasFromImage(image, width, height, options = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: options.background == null });
  if (!context) throw new Error("Canvas processing is unavailable in this browser.");
  if (options.background) {
    context.fillStyle = options.background;
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);
  return canvas;
}

export function extensionForType(type) {
  if (type === "image/jpeg") return "jpg";
  if (type === "image/webp") return "webp";
  return "png";
}

export function makeOutputName(originalName, suffix, type) {
  const base = (originalName || "image").replace(/\.[^/.]+$/, "") || "image";
  return `${base}-${suffix}.${extensionForType(type)}`;
}

export function downloadBlob(blob, filename) {
  if (!blob) throw new Error("There is no image ready to download.");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function dataUrlToBlob(dataUrl) {
  const response = await fetch(dataUrl);
  if (!response.ok) throw new Error("The enhanced image could not be prepared.");
  return response.blob();
}

export function revokeUrl(url) {
  if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
}

export function humanizeError(error, fallback = "Something went wrong. Try a smaller image.") {
  if (error?.name === "AbortError") return "Processing was cancelled.";
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
