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
      const sx = d.source === "dom" ? scaleX : 1;
      const sy = d.source === "dom" ? scaleY : 1;
      ctx.fillRect(x * sx, y * sy, width * sx, height * sy);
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