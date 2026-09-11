function scaleBbox(bbox, scaleX, scaleY) {
  const [x, y, width, height] = bbox;
  return [x * scaleX, y * scaleY, width * scaleX, height * scaleY];
}

function iou(boxA, boxB) {
  const [ax, ay, aw, ah] = boxA;
  const [bx, by, bw, bh] = boxB;

  const x1 = Math.max(ax, bx);
  const y1 = Math.max(ay, by);
  const x2 = Math.min(ax + aw, bx + bw);
  const y2 = Math.min(ay + ah, by + bh);

  const overlapWidth = Math.max(0, x2 - x1);
  const overlapHeight = Math.max(0, y2 - y1);
  const overlapArea = overlapWidth * overlapHeight;

  const areaA = aw * ah;
  const areaB = bw * bh;
  const unionArea = areaA + areaB - overlapArea;

  return unionArea > 0 ? overlapArea / unionArea : 0;
}

const OVERLAP_THRESHOLD = 0.3;

export function mergeDetections({
  domDetections = [],
  ocrDetections = [],
  visualDetections = [],
  viewport,
  screenshotDims
}) {
  const scaleX = viewport && viewport.width && screenshotDims
    ? screenshotDims.width / viewport.width
    : 1;
  const scaleY = viewport && viewport.height && screenshotDims
    ? screenshotDims.height / viewport.height
    : 1;

  const normalizedDom = domDetections.map((d) => ({
    ...d,
    bbox: scaleBbox(d.bbox, scaleX, scaleY)
  }));

  const ordered = [...normalizedDom, ...ocrDetections, ...visualDetections];

  const merged = [];
  ordered.forEach((detection) => {
    const overlapsExisting = merged.some(
      (existing) => iou(existing.bbox, detection.bbox) > OVERLAP_THRESHOLD
    );
    if (!overlapsExisting) {
      merged.push(detection);
    }
  });

  return merged;
}