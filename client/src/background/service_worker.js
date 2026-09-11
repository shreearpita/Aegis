import {
  captureScreenshot,
  getImageDimensions,
}from "../perception/screenshot.js";
import { detectDomPii } from "../privacy/dom_pii.js";
import { redactScreenshot } from "../privacy/redactor.js";
import { detectTextPii } from "../privacy/text_pii.js";
import { mergeDetections } from "../privacy/region_mapping.js";

console.log("Aegis Service Worker Started");

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Message received:", message);

  if (message.type === "START_AGENT") {
    handleAgentStart(message.task)
      .then((result) => sendResponse(result))
      .catch((error) => {
        console.error(error);

        sendResponse({
          success: false,
          error: error.message,
        });
      });

    return true;
  }
});

async function handleAgentStart(task) {
  console.log("Starting AEGIS Agent...");
  console.log("Task", task);

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  console.log("Active Tab:", {
    id: tab.id,
    url: tab.url,
    title: tab.title,
  });

  let pageContext = null;

  try {
    const response = await chrome.tabs.sendMessage(tab.id, {
      type: "EXTRACT_PAGE_CONTEXT",
    });

    if (response && response.success) {
      pageContext = response.data;
      console.log("Page Context extracted:", pageContext);
    }
  } catch (err) {
    console.warn("Could not reach content script on this tab:", err.message);
  }

  let piiDetections = [];
  if (pageContext && pageContext.elements) {
    piiDetections = detectDomPii(pageContext.elements);
    console.log("DOM PII detected:", piiDetections);
  }

  let screenshotInfo = null;
  let sanitizedScreenshot = null;
  let ocrDetections = [];
  let allDetections = [];

  try {
    const capture = await captureScreenshot(tab.windowId);
    if (capture.success) {
      const dims = await getImageDimensions(capture.dataUrl);
      screenshotInfo = {
        width: dims.width,
        height: dims.height,
        sizeKB: Math.round(capture.dataUrl.length / 1024),
      };
      console.log("Screenshot captured:", screenshotInfo);

      const ocrResult = await detectTextPii(capture.dataUrl);
      if (ocrResult.success) {
        ocrDetections = ocrResult.detections;
      } else {
         console.error("OCR failed internally:", ocrResult.error);
         ocrDetections = [];
}
      console.log("OCR PII detected:", ocrDetections);

      allDetections = mergeDetections({
      domDetections: piiDetections,
      ocrDetections,
      visualDetections: [],
      viewport: pageContext ? pageContext.viewport : null,
      screenshotDims: dims
    });

      const redaction = await redactScreenshot(capture.dataUrl, allDetections);

      if (redaction.success) {
        sanitizedScreenshot = {
          dataUrl: redaction.dataUrl,
          redactedCount: redaction.redactedCount,
        };
        console.log("Screenshot redacted, boxes drawn:", redaction.redactedCount);
      } else {
        console.warn("Redaction failed:", redaction.error);
      }
    } else {
      console.warn("Screenshot capture failed:", capture.error);
    }
  } catch (err) {
    console.warn("Screenshot capture error:", err.message);
  }

  await chrome.storage.session.set({
    agentState: {
      taskId: crypto.randomUUID(),
      goal: task,
      tabId: tab.id,
      url: tab.url,
      title: tab.title,
      step: 0,
      status: "running",
      history: [],
      pageContext,
      piiDetections,
      ocrDetections,
      allDetections,
      screenshotInfo,
      sanitizedScreenshot,
    },
  });
  
  return {
    success: true,
    tabId: tab.id,
    elementFound: pageContext ? pageContext.elements.length : 0,
    piiFound: piiDetections.length,
    ocrFound: ocrDetections.length,
    allFound: allDetections.length,
    screenshotInfo,
    sanitizedScreenshot,
    message: "AEGIS Agent started"
  };
 }