/**
 * Catalog photos are uploaded with wide, uneven white margins, so appliances would
 * float above the floor and look small. contentBox finds the appliance itself.
 */
export interface Box { x: number; y: number; width: number; height: number }

const WHITE = 244;
const MIN_ALPHA = 24;
const MAX_SIDE = 640;

/** The widest group of non-empty rows: a photo can hold several units one above another. */
export function contentBox(data: Uint8ClampedArray, width: number, height: number): Box | null {
  const filled = (x: number, y: number) => {
    const i = (y * width + x) * 4;
    return data[i + 3] > MIN_ALPHA && Math.min(data[i], data[i + 1], data[i + 2]) < WHITE;
  };
  const gap = Math.max(2, Math.round(height * 0.03));
  const bands: { top: number; bottom: number; left: number; right: number }[] = [];
  for (let y = 0; y < height; y++) {
    let left = -1, right = -1, count = 0;
    for (let x = 0; x < width; x++) if (filled(x, y)) { if (left < 0) left = x; right = x; count++; }
    if (count < 2) continue;
    const band = bands[bands.length - 1];
    if (band && y - band.bottom <= gap) {
      band.bottom = y; band.left = Math.min(band.left, left); band.right = Math.max(band.right, right);
    } else bands.push({ top: y, bottom: y, left, right });
  }
  if (!bands.length) return null;
  const area = (band: typeof bands[number]) => (band.right - band.left) ** 2 * (band.bottom - band.top + 1);
  const best = bands.reduce((a, b) => (area(b) > area(a) ? b : a));
  return { x: best.left, y: best.top, width: best.right - best.left + 1, height: best.bottom - best.top + 1 };
}

const cache = new Map<string, Promise<string>>();

/** Resolves to a small trimmed copy. Any failure (network, CORS, canvas) keeps the original photo. */
export function trimmedPhoto(src: string): Promise<string> {
  const saved = cache.get(src);
  if (saved) return saved;
  const result = new Promise<string>((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onerror = () => resolve(src);
    image.onload = () => {
      try {
        const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) return resolve(src);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const box = contentBox(context.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
        if (!box) return resolve(src);
        const output = document.createElement("canvas");
        output.width = box.width; output.height = box.height;
        output.getContext("2d")!.drawImage(canvas, box.x, box.y, box.width, box.height, 0, 0, box.width, box.height);
        resolve(output.toDataURL("image/png"));
      } catch { resolve(src); }
    };
    image.src = src;
  });
  cache.set(src, result);
  return result;
}
