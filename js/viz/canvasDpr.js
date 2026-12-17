export function syncCanvasToDisplay(canvas, aspectRatio = 0.42, fallbackW = 1280) {
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const parentW = canvas.parentElement?.getBoundingClientRect().width || 0;
  const rectW = canvas.getBoundingClientRect().width || 0;
  const w = Math.max(640, Math.round(rectW || parentW || fallbackW));
  const h = Math.max(260, Math.round(w * aspectRatio));
  const targetW = Math.round(w * dpr);
  const targetH = Math.round(h * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  return { w, h, dpr };
}
