//Reads a licence plate from a cropped photo with our CNN (trained in Colab).
//Pipeline: crop → grayscale → black/white (Otsu) → split into characters
//(connected blobs) → each to 28x28 like in training → CNN → "AA-123-BB"
import * as tf from "@tensorflow/tfjs";
import { formatPlate } from "./plates";

const BASE = "/models/plate-cnn/";
export const WORK_HEIGHT = 100; //crop is resized to this height before processing
const PATTERN = "LLDDDLL"; // Georgian plates: letters-digits-letters

//model (same layers as Cell 5 in Colab)
function buildModel(classes, size) {
  return tf.sequential({
    layers: [
      tf.layers.conv2d({
        inputShape: [size, size, 1],
        filters: 32,
        kernelSize: 3,
        activation: "relu",
      }),
      tf.layers.maxPooling2d({ poolSize: 2 }),
      tf.layers.conv2d({ filters: 64, kernelSize: 3, activation: "relu" }),
      tf.layers.maxPooling2d({ poolSize: 2 }),
      tf.layers.flatten(),
      tf.layers.dense({ units: 128, activation: "relu" }),
      tf.layers.dropout({ rate: 0.3 }), // does nothing when predicting
      tf.layers.dense({ units: classes.length, activation: "softmax" }),
    ],
  });
}

let modelPromise = null;

// loads once, later calls reuse it
export function loadPlateModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      const meta = await (await fetch(BASE + "weights.json")).json();
      const buffer = await (await fetch(BASE + "weights.bin")).arrayBuffer();
      const all = new Float32Array(buffer);

      // cut the one long array back into the 8 weight tensors
      let offset = 0;
      const tensors = meta.shapes.map((shape) => {
        const n = shape.reduce((a, b) => a * b, 1);
        const t = tf.tensor(all.subarray(offset, offset + n), shape);
        offset += n;
        return t;
      });

      const model = buildModel(meta.classes, meta.size);
      model.setWeights(tensors);
      tensors.forEach((t) => t.dispose());
      return { model, meta };
    })();
  }
  return modelPromise;
}

//image helpers
function cropToGray(image, crop) {
  const scale = WORK_HEIGHT / crop.h;
  const width = Math.max(1, Math.round(crop.w * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = WORK_HEIGHT;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.w,
    crop.h,
    0,
    0,
    width,
    WORK_HEIGHT,
  );

  const { data } = ctx.getImageData(0, 0, width, WORK_HEIGHT);
  const gray = new Uint8Array(width * WORK_HEIGHT);
  for (let i = 0; i < gray.length; i++) {
    gray[i] =
      0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }
  return { gray, width, height: WORK_HEIGHT };
}

// Otsu: picks the threshold that best separates dark from light pixels
function otsu(gray) {
  const hist = new Array(256).fill(0);
  for (const g of gray) hist[g]++;
  const total = gray.length;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];

  let sumB = 0,
    weightB = 0,
    best = 0,
    threshold = 128;
  for (let t = 0; t < 256; t++) {
    weightB += hist[t];
    if (!weightB) continue;
    const weightF = total - weightB;
    if (!weightF) break;
    sumB += t * hist[t];
    const meanB = sumB / weightB;
    const meanF = (sum - sumB) / weightF;
    const between = weightB * weightF * (meanB - meanF) ** 2;
    if (between > best) {
      best = between;
      threshold = t;
    }
  }
  return threshold;
}

// ink = 1 for character pixels (dark text on a light plate)
function binarize(gray) {
  const t = otsu(gray);
  const ink = new Uint8Array(gray.length);
  let count = 0;
  for (let i = 0; i < gray.length; i++) {
    ink[i] = gray[i] < t ? 1 : 0;
    count += ink[i];
  }
  // light text on dark background → flip
  if (count > gray.length / 2) for (let i = 0; i < ink.length; i++) ink[i] ^= 1;
  return ink;
}

// connected blobs of ink pixels (8 neighbours)
function findBlobs(ink, width, height) {
  const labels = new Int32Array(ink.length);
  const blobs = [];
  let next = 1;

  for (let start = 0; start < ink.length; start++) {
    if (!ink[start] || labels[start]) continue;
    const blob = {
      label: next,
      minX: width,
      minY: height,
      maxX: 0,
      maxY: 0,
      area: 0,
    };
    const stack = [start];
    labels[start] = next;

    while (stack.length) {
      const p = stack.pop();
      const x = p % width;
      const y = (p - x) / width;
      blob.area++;
      blob.minX = Math.min(blob.minX, x);
      blob.maxX = Math.max(blob.maxX, x);
      blob.minY = Math.min(blob.minY, y);
      blob.maxY = Math.max(blob.maxY, y);

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          const q = ny * width + nx;
          if (ink[q] && !labels[q]) {
            labels[q] = next;
            stack.push(q);
          }
        }
      }
    }
    blob.w = blob.maxX - blob.minX + 1;
    blob.h = blob.maxY - blob.minY + 1;
    blobs.push(blob);
    next++;
  }
  return { blobs, labels };
}

// keep blobs that look like characters (drops border, flag, "GE", dashes, dirt)
function pickCharacters(blobs, height) {
  const candidates = blobs.filter(
    (b) =>
      b.h > height * 0.35 &&
      b.h < height * 0.95 &&
      b.w < b.h * 1.2 &&
      b.area > 30,
  );
  if (!candidates.length) return [];

  const heights = candidates.map((b) => b.h).sort((a, b) => a - b);
  const median = heights[Math.floor(heights.length / 2)];
  let chars = candidates.filter((b) => Math.abs(b.h - median) < median * 0.25);

  if (chars.length > PATTERN.length) {
    chars = [...chars]
      .sort((a, b) => Math.abs(a.h - median) - Math.abs(b.h - median))
      .slice(0, PATTERN.length);
  }
  return chars.sort((a, b) => a.minX - b.minX); // left to right
}

// one blob → 28x28, white on black, longest side = INNER, centred (same as Python)
function blobToSquare(blob, labels, width, size, inner) {
  const src = document.createElement("canvas");
  src.width = blob.w;
  src.height = blob.h;
  const sctx = src.getContext("2d");
  const img = sctx.createImageData(blob.w, blob.h);
  for (let y = 0; y < blob.h; y++) {
    for (let x = 0; x < blob.w; x++) {
      const on = labels[(blob.minY + y) * width + blob.minX + x] === blob.label;
      const i = (y * blob.w + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = on ? 255 : 0;
      img.data[i + 3] = 255;
    }
  }
  sctx.putImageData(img, 0, 0);

  const scale = inner / Math.max(blob.w, blob.h);
  const w = Math.max(1, Math.round(blob.w * scale));
  const h = Math.max(1, Math.round(blob.h * scale));

  const out = document.createElement("canvas");
  out.width = size;
  out.height = size;
  const octx = out.getContext("2d");
  octx.fillStyle = "#000";
  octx.fillRect(0, 0, size, size);
  octx.imageSmoothingEnabled = true;
  octx.drawImage(
    src,
    Math.floor((size - w) / 2),
    Math.floor((size - h) / 2),
    w,
    h,
  );

  const { data } = octx.getImageData(0, 0, size, size);
  const pixels = new Float32Array(size * size);
  for (let i = 0; i < pixels.length; i++) pixels[i] = data[i * 4] / 255;
  return pixels;
}

// best class for a position: letters only, digits only, or anything
function bestClass(probs, classes, kind) {
  let best = -1;
  for (let i = 0; i < classes.length; i++) {
    const isDigit = /\d/.test(classes[i]);
    if (kind === "L" && isDigit) continue;
    if (kind === "D" && !isDigit) continue;
    if (best === -1 || probs[i] > probs[best]) best = i;
  }
  return { char: classes[best], confidence: probs[best] };
}

// ---------- main ----------
// image: <img> or canvas; crop: {x, y, w, h} in the image's own pixels
export async function readPlate(image, crop) {
  const { model, meta } = await loadPlateModel();
  const { gray, width, height } = cropToGray(image, crop);
  const ink = binarize(gray);
  const { blobs, labels } = findBlobs(ink, width, height);
  const chars = pickCharacters(blobs, height);
  if (!chars.length) return { plate: "", chars: [], boxes: [] };

  const inputs = chars.map((b) =>
    blobToSquare(b, labels, width, meta.size, meta.inner),
  );
  const probs = tf.tidy(() => {
    const batch = tf.tensor4d(
      inputs.flatMap((p) => Array.from(p)),
      [inputs.length, meta.size, meta.size, 1],
    );
    return model.predict(batch).arraySync();
  });

  const usePattern = chars.length === PATTERN.length;
  const result = probs.map((p, i) =>
    bestClass(p, meta.classes, usePattern ? PATTERN[i] : null),
  );
  const text = result.map((r) => r.char).join("");

  return {
    plate: usePattern ? formatPlate(text) : text,
    chars: result, // [{char, confidence}] — shown in the UI
    boxes: chars.map((b) => ({ x: b.minX, y: b.minY, w: b.w, h: b.h })), // for drawing boxes later
    complete: usePattern,
  };
}
