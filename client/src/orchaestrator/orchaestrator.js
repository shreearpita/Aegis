import { captureScreenshot, getImageDimensions } from "../perception/screenshot.js";
import { detectDomPii } from "../privacy/dom_pii.js";
import { detectTextPii } from "../privacy/text_pii.js";
import { redactScreenshot, downscaleDataUrl } from "../privacy/redactor.js";
import { mergeDetections } from "../privacy/region_mapping.js";
import { buildContext } from "./context_fusion.js";
import { initState, appendHistory } from "./memory.js";
import { resolveLocalValue } from "./local_profile.js";
import { detectVisualPii } from "../privacy/visual_pii.js";

const SERVER_URL = "http://localhost:3000/api/agent";
const MODEL_IMAGE_MAX_WIDTH = 1024;

async function sendContextToServer(context) {
  try {
    const response = await fetch(SERVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(context)
    });
    return await response.json();
  } catch (error) {
    
    console.error("Failed to reach server:", error.message);
    return { success: false, error: error.message };
  }
}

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

async function executeAction(tabId, action, elements) {
  if (!action || ["DONE", "FAIL", "WAIT"].includes(action.type)) {
    return { success: true, skipped: true };
  }

  let value = null;
  if (action.type === "TYPE" && action.target) {
    const element = elements.find((el) => el.id === action.target.elementId);
    value = element ? resolveLocalValue(element) : null;
  }

  try {
    return await chrome.tabs.sendMessage(tabId, { type: "EXECUTE_ACTION", action, value });
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function runObservationCycle(task) {
  const timings = {};
  const t0 = performance.now();

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const state = await initState({ goal: task, tab });

  const pageContext = await extractPageContext(tab.id);
  timings.domExtraction = performance.now() - t0;
  console.log("Page Context extracted:", pageContext);

  const t1 = performance.now();
  const domDetections = pageContext && pageContext.elements
    ? detectDomPii(pageContext.elements)
    : [];
  timings.domPiiDetection = performance.now() - t1;
  console.log("DOM PII detected:", domDetections);

  let sanitizedScreenshotDataUrl = null;
  let allDetections = [];
  let ocrDetections = [];
  let visualDetections = [];
  let redactedCount = 0;

  const t2 = performance.now();
  const capture = await captureScreenshot(tab.windowId);
  timings.screenshotCapture = performance.now() - t2;

  if (capture.success) {
    const dims = await getImageDimensions(capture.dataUrl);

    const t3 = performance.now();
    const ocrResult = await detectTextPii(capture.dataUrl);
    ocrDetections = ocrResult.success ? ocrResult.detections : [];
    timings.ocrDetection = performance.now() - t3;
    console.log("OCR PII detected:", ocrDetections);

    const t3b = performance.now();
    const visualResult = await detectVisualPii(capture.dataUrl);
    visualDetections = visualResult.success ? visualResult.detections : [];
    timings.visualDetection = performance.now() - t3b;
    if (!visualResult.success) {
      console.warn("Visual detection failed:", visualResult.error);
    }
    console.log("Visual PII detected:", visualDetections, visualResult.debug);

    allDetections = mergeDetections({
      domDetections,
      ocrDetections,
      visualDetections,
      viewport: pageContext ? pageContext.viewport : null,
      screenshotDims: dims
    });

    const t4 = performance.now();
    const redaction = await redactScreenshot(capture.dataUrl, allDetections);
    timings.redaction = performance.now() - t4;

    if (redaction.success) {
      sanitizedScreenshotDataUrl = await downscaleDataUrl(redaction.dataUrl, MODEL_IMAGE_MAX_WIDTH);
      redactedCount = redaction.redactedCount;
      console.log("Screenshot redacted, boxes drawn:", redactedCount);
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
  await chrome.storage.session.set({ lastSanitizedScreenshot: sanitizedScreenshotDataUrl });

  const t5 = performance.now();
  const agentResponse = await sendContextToServer(context);
  timings.serverReasoning = performance.now() - t5;
  console.log("Agent response:", agentResponse);

  const t6 = performance.now();
  let executionResult = { success: false, skipped: true };
  if (agentResponse.success && agentResponse.action) {
    executionResult = await executeAction(tab.id, agentResponse.action, pageContext ? pageContext.elements : []);
    console.log("Execution result:", executionResult);
  }
  timings.actionExecution = performance.now() - t6;
  timings.total = performance.now() - t0;

  await appendHistory({
    action: agentResponse.success ? agentResponse.action : { type: "ERROR" },
    executionResult,
    result: executionResult.success ? "success" : "failed"
  });

  const summary = {
    task,
    elementsFound: pageContext ? pageContext.elements.length : 0,
    piiDetection: {
      domHits: domDetections.length,
      ocrHits: ocrDetections.length,
      mergedTotal: allDetections.length,
      visualHits: visualDetections.length,
    },
    
    redactionBoxesDrawn: redactedCount,
    agentDecision: agentResponse.success ? agentResponse.action : null,
    executionSuccess: executionResult.success,
    timingMs: {
      domExtraction: Math.round(timings.domExtraction),
      domPiiDetection: Math.round(timings.domPiiDetection),
      screenshotCapture: Math.round(timings.screenshotCapture),
      ocrDetection: Math.round(timings.ocrDetection || 0),
      redaction: Math.round(timings.redaction || 0),
      serverReasoning: Math.round(timings.serverReasoning),
      actionExecution: Math.round(timings.actionExecution),
      visualDetection: Math.round(timings.visualDetection || 0),
      total: Math.round(timings.total)
    },
    
  };

  console.log("=== AEGIS RUN SUMMARY ===", summary);

  return {
    success: true,
    tabId: tab.id,
    elementFound: pageContext ? pageContext.elements.length : 0,
    piiFound: allDetections.length,
    context,
    agentResponse,
    executionResult,
    summary
  };
}