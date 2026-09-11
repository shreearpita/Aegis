async function ensureOffscreenDocument() {
  try {
    await chrome.offscreen.createDocument({
      url: "src/offscreen/offscreen.html",
      reasons: ["WORKERS"],
      justification: "Run Tesseract.js OCR worker for on-device PII detection"
    });
  } catch (err) {
    if (!err.message || !err.message.includes("single offscreen")) {
      throw err;
    }
  }
}

export async function detectTextPii(dataUrl) {
  try {
    await ensureOffscreenDocument();
    const result = await chrome.runtime.sendMessage({ type: "RUN_OCR", dataUrl });
    return result || { success: false, error: "No response from offscreen document", detections: [] };
  } catch (error) {
    return { success: false, error: error.message, detections: [] };
  }
}