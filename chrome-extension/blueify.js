// Turns skin-coloured pixels blue, keeping their luminance so shadows and relief stay.
// Skin = the classic YCbCr box (Cb 77-127, Cr 133-173), with a soft margin so the
// edges blend instead of making a hard cut-out.
const BLUE_SETTINGS = {
  hue: 210,
  saturation: 0.9,
  margin: 10,
  minChroma: 8, // below that it is grey (grey hair, white shirt): left alone
  minLuma: 25, // below that it is a dark jacket or a shadow: left alone
};

function blueifyImageData(imageData, settings = BLUE_SETTINGS) {
  const { hue, saturation, margin, minChroma, minLuma } = settings;
  const d = imageData.data;
  const band = (v, lo, hi) => Math.min(1, Math.max(0, Math.min(v - (lo - margin), hi + margin - v) / margin));
  const sector = (hue / 60) % 2;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    if (d[i + 3] < 10 || r <= g || r <= b) continue;
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    const chroma = Math.hypot(cb - 128, cr - 128);
    const w =
      band(cb, 77, 127) *
      band(cr, 133, 173) *
      Math.min(1, Math.max(0, (chroma - minChroma) / 8)) *
      Math.min(1, Math.max(0, (y - minLuma) / 20));
    if (w <= 0) continue;
    // HSL -> RGB for a hue between 180 and 240 (cyan to blue): (m, x + m, c + m)
    const l = Math.min(1, (y / 255) * 0.85 + 0.05);
    const c = (1 - Math.abs(2 * l - 1)) * saturation;
    const x = c * (1 - Math.abs(sector - 1));
    const m = l - c / 2;
    d[i] = r * (1 - w) + m * 255 * w;
    d[i + 1] = g * (1 - w) + (x + m) * 255 * w;
    d[i + 2] = b * (1 - w) + (c + m) * 255 * w;
  }
  return imageData;
}

// Loads `src` (a data:, blob: or same-origin URL), returns a blue data: URL.
async function blueifyUrl(src, settings, mimeType = '', maxSide = 1600) {
  const img = new Image();
  // An image from a CDN that sends CORS headers can still be read without the service worker.
  if (!src.startsWith('data:') && !src.startsWith('blob:')) img.crossOrigin = 'anonymous';
  img.src = src;
  await img.decode();
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  ctx.putImageData(blueifyImageData(data, settings), 0, 0);
  const type = mimeType || src.slice(5, src.indexOf(';'));
  const isPng = type === 'image/png' || type === 'image/webp' || type === 'image/gif';
  return isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.9);
}
