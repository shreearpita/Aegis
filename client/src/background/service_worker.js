import { runObservationCycle } from "../orchaestrator/orchaestrator.js";

console.log("Aegis Service Worker Started");

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Message received:", message);

  if (message.type === "START_AGENT") {
    runObservationCycle(message.task)
      .then((result) => sendResponse(result))
      .catch((error) => {
        console.error(error);
        sendResponse({ success: false, error: error.message });
      });

    return true;
  }
});