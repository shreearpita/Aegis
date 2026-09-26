function simulateType(el, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type !== "EXECUTE_ACTION") return;

  const { action, value } = message;
  const elementId = action.target ? action.target.elementId : null;
  const el = elementId ? document.getElementById(elementId) : null;

  if (!el && action.type !== "SCROLL" && action.type !== "WAIT") {
    sendResponse({ success: false, error: `Element ${elementId} not found` });
    return;
  }

  try {
    switch (action.type) {
      case "CLICK":
        el.click();
        sendResponse({ success: true });
        break;

      case "TYPE":
        if (value === null || value === undefined) {
          sendResponse({ success: false, error: "No local value available for this field" });
          break;
        }
        simulateType(el, value);
        sendResponse({ success: true });
        break;

      case "SELECT":
        el.value = value;
        el.dispatchEvent(new Event("change", { bubbles: true }));
        sendResponse({ success: true });
        break;

      case "SCROLL":
        window.scrollBy(0, 400);
        sendResponse({ success: true });
        break;

      default:
        sendResponse({ success: false, error: `Unsupported action type: ${action.type}` });
    }
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }

  return true;
});