const SENSITIVE_KEYWORDS = [
  "password", "pass", "pwd",
  "email",
  "phone", "mobile",
  "ssn", "social security",
  "account", "acct",
  "token", "secret", "api key", "apikey",
  "credit card", "card number", "cvv",
  "otp", "pin"
];

const SENSITIVE_INPUT_TYPES = ["password"];

function matchesSensitiveKeyword(text) {
  if (!text) return null;
  const lower = text.toLowerCase();
  return SENSITIVE_KEYWORDS.find((keyword) => lower.includes(keyword)) || null;
}

export function detectDomPii(elements) {
  const detections = [];

  elements.forEach((el) => {
    let matchedType = null;
    let confidence = 0;

    if (SENSITIVE_INPUT_TYPES.includes(el.type)) {
      matchedType = el.type;
      confidence = 1.0;
    } else {
      const keyword =
        matchesSensitiveKeyword(el.name) ||
        matchesSensitiveKeyword(el.label) ||
        matchesSensitiveKeyword(el.placeholder) ||
        matchesSensitiveKeyword(el.id);

      if (keyword) {
        matchedType = keyword;
        confidence = 0.85;
      } else if (el.type === "email") {
        matchedType = "email";
        confidence = 1.0;
      }
    }

    if (matchedType) {
      detections.push({
        source: "dom",
        elementId: el.id,
        type: matchedType,
        bbox: [el.bbox.x, el.bbox.y, el.bbox.width, el.bbox.height],
        confidence
      });
    }
  });

  return detections;
}