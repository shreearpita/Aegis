export async function redactScreenshot(dataUrl, detections, viewport) {
  if (!detections || detections.length === 0) {
    return { success: true, dataUrl, redactedCount: 0 };
  }

  try {
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);

    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);

    const scaleX = viewport && viewport.width ? bitmap.width / viewport.width : 1;
    const scaleY = viewport && viewport.height ? bitmap.height / viewport.height : 1;

    ctx.fillStyle = "#000000";

      detections.forEach((d) => {
      const [x, y, width, height] = d.bbox;
      ctx.fillRect(x, y, width, height);
    });

    bitmap.close();

    const outputBlob = await canvas.convertToBlob({ type: "image/png" });
    const sanitizedDataUrl = await blobToDataUrl(outputBlob);

    return {
      success: true,
      dataUrl: sanitizedDataUrl,
      redactedCount: detections.length
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function blobToDataUrl(blob) {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;

  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }

  const base64 = btoa(binary);
  return `data:${blob.type};base64,${base64}`;
}

export async function downscaleDataUrl(dataUrl, maxWidth = 1024) {
  const blob = await (await fetch(dataUrl)).blob();
  const bitmap = await createImageBitmap(blob);

  if (bitmap.width <= maxWidth) {
    bitmap.close();
    return dataUrl;
  }

  const scale = maxWidth / bitmap.width;
  const canvas = new OffscreenCanvas(maxWidth, Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const out = await canvas.convertToBlob({ type: "image/png" });
  return blobToDataUrl(out);
}