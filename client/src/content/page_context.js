console.log("AEGIS Content script Loaded");

function getLabelText(el) {
  if (el.labels && el.labels.length > 0) {
    return el.labels[0].innerText.trim();
  }
  if (el.getAttribute("aria-label")) {
    return el.getAttribute("aria-label");
  }
  return "";
}

function getBbox(el) {
  const rect = el.getBoundingClientRect();
  return {
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width: Math.round(rect.width),
    height: Math.round(rect.height)
  };
}

function ensureElementId(el, fallbackId) {
  if (!el.id) {
    el.id = fallbackId;
  }
  return el.id;
}

function extractPageContext() {
  const elements = [];
  let counter = 0;

  document.querySelectorAll("input, textarea").forEach((el) => {
    const id = ensureElementId(el, `aegis_el_${counter++}`);
    elements.push({
      id,
      type: el.tagName === "TEXTAREA" ? "textarea" : (el.type || "text"),
      label: getLabelText(el),
      placeholder: el.placeholder || "",
      name: el.name || "",
      hasValue: el.value.trim().length > 0,
      bbox: getBbox(el)
    });
  });

  document.querySelectorAll("select").forEach((el) => {
    const id = ensureElementId(el, `aegis_el_${counter++}`);
    elements.push({
      id,
      type: "select",
      label: getLabelText(el),
      options: Array.from(el.options).map((o) => o.text),
      bbox: getBbox(el)
    });
  });

  document.querySelectorAll("button, input[type=submit], input[type=button]").forEach((el) => {
    const id = ensureElementId(el, `aegis_el_${counter++}`);
    elements.push({
      id,
      type: "button",
      label: (el.innerText || el.value || "").trim(),
      bbox: getBbox(el)
    });
  });

  return {
    title: document.title,
    url: window.location.href,
    viewport: {
      width: window.innerWidth,
      height: window.innerHeight
    },
    elements
  };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "EXTRACT_PAGE_CONTEXT") {
    const pageContext = extractPageContext();
    sendResponse({ success: true, data: pageContext });
  }
});