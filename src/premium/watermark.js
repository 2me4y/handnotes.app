/**
 * Diagonal repeating "handnotes.app" watermark drawn over a page for free users.
 * Dense enough that a screenshot of the preview is not usable, light enough that the
 * handwriting stays readable while editing.
 */
export function drawWatermark(ctx, width, height) {
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#4b5563';
  ctx.font = '600 46px Inter, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-Math.PI / 6);
  const diag = Math.sqrt(width * width + height * height);
  const stepX = 420;
  const stepY = 170;
  for (let y = -diag / 2; y < diag / 2; y += stepY) {
    const shift = (Math.round(y / stepY) % 2) * (stepX / 2);
    for (let x = -diag / 2; x < diag / 2; x += stepX) {
      ctx.fillText('handnotes.app', x + shift, y);
    }
  }
  ctx.restore();
}
