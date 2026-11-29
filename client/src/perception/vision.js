import { InferenceSession, Tensor, env } from "../lib/onnx/ort.wasm.min.mjs";

env.wasm.wasmPaths = chrome.runtime.getURL("src/lib/onnx/");
env.wasm.numThreads = 1;

const MODEL_URL = chrome.runtime.getURL("src/lib/yolo/yolov8n-face.onnx");
const INPUT_SIZE = 640;
const CONF_THRESHOLD = 0.5;
const IOU_THRESHOLD = 0.45;

let sessionPromise = null;

function getSession() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      const response = await fetch(MODEL_URL);
      if (!response.ok) {
        throw new Error(`Model fetch failed with status ${response.status}`);
      }
      const bytes = new Uint8Array(await response.arrayBuffer());
      return InferenceSession.create(bytes, { executionProviders: ["wasm"] });
    })().catch((error) => {
      sessionPromise = null;
      throw error;
    });
  }
  return sessionPromise;
}

export async function probeModel() {
  try {
    const t0 = performance.now();
    const session = await getSession();
    const loadMs = Math.round(performance.now() - t0);

    const inputName = session.inputNames[0];
    const dummy = new Tensor("float32", new Float32Array(3 * 640 * 640), [1, 3, 640, 640]);

    const t1 = performance.now();
    const results = await session.run({ [inputName]: dummy });
    const runMs = Math.round(performance.now() - t1);

    const outputShapes = {};
    session.outputNames.forEach((name) => {
      outputShapes[name] = Array.from(results[name].dims);
    });

    return {
      success: true,
      inputNames: [...session.inputNames],
      outputNames: [...session.outputNames],
      outputShapes,
      loadMs,
      runMs
    };
  } catch (error) {
    return { success: false, error: error.message || String(error) };
  }
}

// Shrink the screenshot to fit 640x640 without stretching it, pad the rest with gray.
function letterbox(bitmap) {
  const scale = Math.min(INPUT_SIZE / bitmap.width, INPUT_SIZE / bitmap.height);
  const newWidth = Math.round(bitmap.width * scale);
  const newHeight = Math.round(bitmap.height * scale);
  const padX = Math.floor((INPUT_SIZE - newWidth) / 2);
  const padY = Math.floor((INPUT_SIZE - newHeight) / 2);

  const canvas = new OffscreenCanvas(INPUT_SIZE, INPUT_SIZE);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgb(114,114,114)";
  ctx.fillRect(0, 0, INPUT_SIZE, INPUT_SIZE);
  ctx.drawImage(bitmap, 0, 0, bitmap.width, bitmap.height, padX, padY, newWidth, newHeight);

  return { canvas, scale, padX, padY };
}

// Pixels -> numbers between 0 and 1, grouped by channel (all R, then all G, then all B).
function toTensor(imageData) {
  const { data } = imageData;
  const area = INPUT_SIZE * INPUT_SIZE;
  const floats = new Float32Array(3 * area);

  for (let i = 0; i < area; i++) {
    floats[i] = data[i * 4] / 255;
    floats[area + i] = data[i * 4 + 1] / 255;
    floats[2 * area + i] = data[i * 4 + 2] / 255;
  }

  return new Tensor("float32", floats, [1, 3, INPUT_SIZE, INPUT_SIZE]);
}

function iou(a, b) {
  const [ax, ay, aw, ah] = a;
  const [bx, by, bw, bh] = b;

  const overlapW = Math.max(0, Math.min(ax + aw, bx + bw) - Math.max(ax, bx));
  const overlapH = Math.max(0, Math.min(ay + ah, by + bh) - Math.max(ay, by));
  const overlap = overlapW * overlapH;
  const union = aw * ah + bw * bh - overlap;

  return union > 0 ? overlap / union : 0;
}

// Many raw boxes land on the same face; keep only the most confident one.
function nms(boxes) {
  const sorted = [...boxes].sort((a, b) => b.confidence - a.confidence);
  const kept = [];

  sorted.forEach((box) => {
    if (!kept.some((k) => iou(k.bbox, box.bbox) > IOU_THRESHOLD)) {
      kept.push(box);
    }
  });

  return kept;
}

function decode(tensor, scale, padX, padY, imgW, imgH) {
  const data = tensor.data;
  const [, d1, d2] = tensor.dims;
  const channelsFirst = d1 < d2;
  const numAnchors = channelsFirst ? d2 : d1;
  const numChannels = channelsFirst ? d1 : d2;

  const read = (anchor, channel) =>
    channelsFirst
      ? data[channel * numAnchors + anchor]
      : data[anchor * numChannels + channel];

  let maxConfidence = 0;
  const candidates = [];

  for (let i = 0; i < numAnchors; i++) {
    const confidence = read(i, 4);
    if (confidence > maxConfidence) maxConfidence = confidence;
    if (confidence < CONF_THRESHOLD) continue;

    const cx = read(i, 0);
    const cy = read(i, 1);
    const w = read(i, 2);
    const h = read(i, 3);

    // Undo the letterbox: back from 640x640 space to real screenshot pixels.
    const x = (cx - w / 2 - padX) / scale;
    const y = (cy - h / 2 - padY) / scale;

    const x1 = Math.max(0, x);
    const y1 = Math.max(0, y);
    const x2 = Math.min(imgW, x + w / scale);
    const y2 = Math.min(imgH, y + h / scale);
    if (x2 <= x1 || y2 <= y1) continue;

    candidates.push({
      source: "visual",
      type: "face",
      bbox: [x1, y1, x2 - x1, y2 - y1],
      confidence
    });
  }

  return {
    detections: nms(candidates),
    maxConfidence,
    outputDims: [numChannels, numAnchors]
  };
}

export async function detectFaces(dataUrl) {
  try {
    const session = await getSession();

    const blob = await (await fetch(dataUrl)).blob();
    const bitmap = await createImageBitmap(blob);
    const imgW = bitmap.width;
    const imgH = bitmap.height;

    const { canvas, scale, padX, padY } = letterbox(bitmap);
    bitmap.close();

    const imageData = canvas.getContext("2d").getImageData(0, 0, INPUT_SIZE, INPUT_SIZE);
    const tensor = toTensor(imageData);

    const t0 = performance.now();
    const results = await session.run({ [session.inputNames[0]]: tensor });
    const inferenceMs = Math.round(performance.now() - t0);

    const output = results[session.outputNames[0]];
    const { detections, maxConfidence, outputDims } = decode(output, scale, padX, padY, imgW, imgH);

    return {
      success: true,
      detections,
      debug: {
        outputDims,
        maxConfidence: Number(maxConfidence.toFixed(3)),
        inferenceMs
      }
    };
  } catch (error) {
    return { success: false, error: error.message || String(error), detections: [] };
  }
}