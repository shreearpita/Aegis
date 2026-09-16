export function buildPrompt(context) {
  const systemPrompt = `You are a browser automation assistant. You are given a user's goal, the visible interactive elements on the current webpage, and a screenshot with sensitive regions blacked out for privacy.

Decide the single next best action to move toward the goal. Only reference elements from the list given — never invent one. If an element is marked sensitive, you may target it, but never output or guess its actual value yourself.

Respond with ONLY valid JSON in this exact shape, nothing else:
{
  "status": "continue" | "done" | "fail",
  "action": {
    "type": "CLICK" | "TYPE" | "SELECT" | "SCROLL" | "WAIT" | "DONE" | "FAIL",
    "target": { "elementId": "..." },
    "valueSource": "local_data"
  },
  "confidence": 0.0-1.0
}`;

  const domSummary = context.dom.elements
    .map((el) => `- id: ${el.id}, type: ${el.type}, label: "${el.label || ""}", sensitive: ${!!el.isSensitive}`)
    .join("\n");

  const userText = `Goal: ${context.task.goal}\n\nPage: ${context.page.title} (${context.page.url})\n\nElements:\n${domSummary}\n\nStep: ${context.state.step}`;

  return { systemPrompt, userText };
}