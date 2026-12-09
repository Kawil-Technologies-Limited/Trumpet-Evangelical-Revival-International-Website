// Draws the verse picture (1080 × 1350 PNG) in TERIn's colours. Loaded only when someone taps "Share the verse".
const W = 1080;
const H = 1350;
const PAD = 96;
const C = { navy: "#0b1f3a", navy2: "#12305a", royal: "#1d4e8c", gold: "#f0c058", mist: "#93bbc5", white: "#ffffff" };
const SERIF = '"Fraunces", Georgia, serif';
const SANS = '"Manrope", system-ui, Arial, sans-serif';

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

function wrap(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function spaced(ctx, text, x, y, spacing) {
  if ("letterSpacing" in ctx) {
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(text, x, y);
    ctx.letterSpacing = "0px";
    return;
  }
  ctx.fillText(text.split("").join(String.fromCharCode(8202)), x, y);
}

export async function drawVerseCard({ text = "", ref = "" }) {
  await Promise.all([
    document.fonts?.load(`italic 500 64px ${SERIF}`),
    document.fonts?.load(`700 30px ${SANS}`),
  ]).catch(() => {});
  const emblem = await loadImage("/icons/icon-512.png");

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Background: night sky to royal, with the sunrise glow top right
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, C.navy);
  bg.addColorStop(0.5, C.navy2);
  bg.addColorStop(1, C.royal);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.9, 0, 0, W * 0.9, 0, W * 0.9);
  glow.addColorStop(0, "rgba(240,192,88,0.42)");
  glow.addColorStop(1, "rgba(240,192,88,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Light rays from the sun
  ctx.save();
  ctx.translate(W * 0.92, -40);
  for (let i = 0; i < 9; i++) {
    ctx.rotate(0.13);
    ctx.fillStyle = `rgba(240,192,88,${0.035 + (i % 2) * 0.025})`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-40, H * 1.1);
    ctx.lineTo(40, H * 1.1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Sound-wave rings, bottom left
  ctx.save();
  ctx.strokeStyle = "rgba(147,187,197,0.16)";
  ctx.lineWidth = 2;
  for (let r = 140; r < 620; r += 90) {
    ctx.beginPath();
    ctx.arc(0, H, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Label
  ctx.fillStyle = C.gold;
  ctx.font = `700 28px ${SANS}`;
  ctx.textBaseline = "alphabetic";
  spaced(ctx, "VERSE OF THE WEEK", PAD, PAD + 40, 5);

  // Big quotation mark
  ctx.fillStyle = "rgba(240,192,88,0.22)";
  ctx.font = `600 320px ${SERIF}`;
  ctx.fillText("“", PAD - 30, PAD + 330);

  // Verse: largest size that fits the space
  const maxW = W - PAD * 2;
  const top = PAD + 150;
  const bottom = H - 360;
  let size = 84;
  let lines = [];
  for (; size >= 38; size -= 2) {
    ctx.font = `italic 500 ${size}px ${SERIF}`;
    lines = wrap(ctx, text, maxW);
    if (lines.length * size * 1.28 <= bottom - top) break;
  }
  ctx.fillStyle = C.white;
  ctx.font = `italic 500 ${size}px ${SERIF}`;
  const lh = size * 1.28;
  const blockH = lines.length * lh;
  let y = top + (bottom - top - blockH) / 2 + size;
  for (const l of lines) {
    ctx.fillText(l, PAD, y);
    y += lh;
  }

  // Reference
  ctx.fillStyle = C.gold;
  ctx.font = `700 34px ${SANS}`;
  spaced(ctx, String(ref).toUpperCase(), PAD, y + 34, 3);
  const refW = ctx.measureText(String(ref).toUpperCase()).width + String(ref).length * 3;
  ctx.fillStyle = C.mist;
  ctx.font = `600 28px ${SANS}`;
  ctx.fillText("KJV", PAD + refW + 18, y + 34);

  // Footer: emblem, name and address
  const fy = H - PAD - 96;
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(PAD, fy - 40, maxW, 2);
  if (emblem) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(PAD + 48, fy + 48, 48, 0, Math.PI * 2);
    ctx.fillStyle = C.white;
    ctx.fill();
    ctx.clip();
    ctx.drawImage(emblem, PAD, fy, 96, 96);
    ctx.restore();
  }
  ctx.fillStyle = C.white;
  ctx.font = `600 34px ${SERIF}`;
  ctx.fillText("Trumpet Evangelical Revival International", PAD + 124, fy + 42, maxW - 124);
  ctx.fillStyle = C.gold;
  ctx.font = `700 28px ${SANS}`;
  ctx.fillText("terin.org.ug  ·  God Is Love", PAD + 124, fy + 84);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
}
