import {
  captureScreenshot,
  getImageDimensions,
} 
from "../perception/screenshot.js";
import { detectDomPii } from "../privacy/dom-pii.js";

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
      screenshotInfo,
    },
  });

  return {
    success: true,
    tabId: tab.id,
    elementFound: pageContext ? pageContext.elements.length : 0,
    piiFound: piiDetections.length,
    screenshotInfo,
    message: "AEGIS Agent started"
   };
}
