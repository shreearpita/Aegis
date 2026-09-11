import Tesseract from "../lib/tesseract/tesseract.esm.min.js";
const { createWorker } = Tesseract;

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX = /(\+?\d{1,3}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/;
const ACCOUNT_REGEX = /^\d{9,18}$/;
const TOKEN_REGEX = /^[A-Za-z0-9_-]{20,}$/;

function classify(word) {
  if (!word) return null;
  if (EMAIL_REGEX.test(word)) return "email";
  if (TOKEN_REGEX.test(word)) return "token";
  if (ACCOUNT_REGEX.test(word)) return "account_number";
  if (PHONE_REGEX.test(word) && word.replace(/\D/g, "").length >= 7) return "phone";
  return null;
}

let workerPromise = null;

function getWorker() {
  if (!workerPromise) {
    workerPromise = createWorker("eng", 1, {
      workerPath: chrome.runtime.getURL("src/lib/tesseract/worker.min.js"),
      corePath: chrome.runtime.getURL("src/lib/tesseract/tesseract-core-lstm.wasm.js"),
      workerBlobURL: false,
      logger: () => {}
    });
  }
  return workerPromise;
}
async function runOcr(dataUrl) {
  try {
    const worker = await getWorker();
    const { data } = await worker.recognize(dataUrl);
    console.log("Raw OCR text:", data.text);

    const detections = [];
    (data.words || []).forEach((word) => {
      const type = classify(word.text.trim());
      if (type) {
        detections.push({
          source: "ocr",
          type,
          bbox: [
            word.bbox.x0,
            word.bbox.y0,
            word.bbox.x1 - word.bbox.x0,
            word.bbox.y1 - word.bbox.y0
          ],
          confidence: Math.min(word.confidence / 100, 1)
        });
      }
    });

    return { success: true, detections };
  } catch (error) {
    return { success: false, error: error.message, detections: [] };
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "RUN_OCR") {
    runOcr(message.dataUrl).then(sendResponse);
    return true;
  }
});