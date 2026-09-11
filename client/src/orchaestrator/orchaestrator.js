import { captureScreenshot, getImageDimensions } from "../perception/screenshot.js";
import { detectDomPii } from "../privacy/dom_pii.js";
import { detectTextPii } from "../privacy/text_pii.js";
import { redactScreenshot } from "../privacy/redactor.js";
import { mergeDetections } from "../privacy/region_mapping.js";
import { buildContext } from "./context_fusion.js";
import { initState, appendHistory } from "./memory.js";

async function extractPageContext(tabId) {
  try {
    const response = await chrome.tabs.sendMessage(tabId, {
      type: "EXTRACT_PAGE_CONTEXT"
    });
    return response && response.success ? response.data : null;
  } catch (err) {
    console.warn("Could not reach content script on this tab:", err.message);
    return null;
  }
}

export async function runObservationCycle(task) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const state = await initState({ goal: task, tab });

  const pageContext = await extractPageContext(tab.id);
  console.log("Page Context extracted:", pageContext);

  const domDetections = pageContext && pageContext.elements
    ? detectDomPii(pageContext.elements)
    : [];
  console.log("DOM PII detected:", domDetections);

  let sanitizedScreenshotDataUrl = null;
  let allDetections = [];

  const capture = await captureScreenshot(tab.windowId);
  if (capture.success) {
    const dims = await getImageDimensions(capture.dataUrl);

    const ocrResult = await detectTextPii(capture.dataUrl);
    const ocrDetections = ocrResult.success ? ocrResult.detections : [];
    console.log("OCR PII detected:", ocrDetections);

    allDetections = mergeDetections({
      domDetections,
      ocrDetections,
      visualDetections: [],
      viewport: pageContext ? pageContext.viewport : null,
      screenshotDims: dims
    });

    const redaction = await redactScreenshot(capture.dataUrl, allDetections);
    if (redaction.success) {
      sanitizedScreenshotDataUrl = redaction.dataUrl;
      console.log("Screenshot redacted, boxes drawn:", redaction.redactedCount);
    } else {
      console.warn("Redaction failed:", redaction.error);
    }
  } else {
    console.warn("Screenshot capture failed:", capture.error);
  }

  const sensitiveElementIds = new Set(
    domDetections.filter((d) => d.elementId).map((d) => d.elementId)
  );

  const context = buildContext({
    goal: task,
    page: { url: tab.url, title: tab.title },
    elements: pageContext ? pageContext.elements : [],
    sanitizedScreenshotDataUrl,
    sensitiveElementIds,
    history: state.history,
    step: state.step
  });

  console.log("Sanitized context built:", context);

  await appendHistory({ action: "OBSERVE", result: "success" });

  return {
    success: true,
    tabId: tab.id,
    elementFound: pageContext ? pageContext.elements.length : 0,
    piiFound: allDetections.length,
    context
  };
}