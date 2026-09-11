export function buildContext({
  goal,
  page,
  elements,
  sanitizedScreenshotDataUrl,
  sensitiveElementIds,
  history,
  step
}) {
  const safeElements = (elements || []).map((el) => ({
    ...el,
    isSensitive: sensitiveElementIds.has(el.id)
  }));

  return {
    task: { goal },
    page: { url: page.url, title: page.title },
    dom: { elements: safeElements },
    visual: { screenshot: sanitizedScreenshotDataUrl || null },
    history: history || [],
    state: { step: step || 0 }
  };
}