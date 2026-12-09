import {
  PLUSHIE_KAYAM_3_HORNS,
  PLUSHIE_PUNGPUI_STARFISH,
  PROP_HEART_AMBER,
  PROP_POPCORN,
  PROP_STARFISH_MINI,
  drawPhotoboothVignette,
  drawPixelGrid,
  drawPixelText,
  measurePixelText,
} from './pixelSprites';

export type CustomCompanion = 'pizza' | 'kayam' | 'pungpui' | 'both';
export type CustomStripTheme = 'classic' | 'crimson' | 'cream';

export interface CustomShotConfig {
  pose: 0 | 1 | 2 | 3;
  companion: CustomCompanion;
}

export const CUSTOM_POSE_LABELS: readonly { id: 0 | 1 | 2 | 3; label: string }[] = [
  { id: 0, label: 'กอดหมอน' },
  { id: 1, label: 'ซบไหล่' },
  { id: 2, label: 'จุ๊บแก้ม' },
  { id: 3, label: 'งับเล่น' },
];

export const CUSTOM_COMPANION_LABELS: readonly { id: CustomCompanion; label: string }[] = [
  { id: 'pizza', label: 'หมอนพิซซ่า' },
  { id: 'kayam', label: 'อุ้มน้องกะหย่ำ' },
  { id: 'pungpui', label: 'อุ้มน้องพุงพุ้ย' },
  { id: 'both', label: 'ครบ 4 ตัว' },
];

export const CUSTOM_THEME_LABELS: readonly {
  id: CustomStripTheme;
  label: string;
  bg: string;
  hole: string;
  title: string;
  accent: string;
}[] = [
  {
    id: 'classic',
    label: '35mm ดำคลาสสิก',
    bg: '#100f0e',
    hole: '#efe9de',
    title: '#efe9de',
    accent: '#e07a3d',
  },
  {
    id: 'crimson',
    label: 'โรงหนังแดงเข้ม',
    bg: '#4b161d',
    hole: '#f7eedd',
    title: '#f7eedd',
    accent: '#e8be63',
  },
  {
    id: 'cream',
    label: 'ฟิล์มครีมอบอุ่น',
    bg: '#f2e8d5',
    hole: '#2a221e',
    title: '#1f1714',
    accent: '#c45129',
  },
];

/**
 * Renders one single customizable Diary Photobooth pixel shot (96x64 native px),
 * layering optional กะหย่ำ (3-horn green triceratops) and/or พุงพุ้ย (grey seal w/ starfish)
 * right onto the cinema seats with Bamee & Fox!
 */
export function drawCustomPhotoboothShot(
  ctx: CanvasRenderingContext2D,
  shot: CustomShotConfig,
  tick: number,
  x: number,
  y: number,
  scale = 2,
  flashAlpha = 0
): void {
  drawPhotoboothVignette(ctx, shot.pose, tick, x, y, scale, 0);

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);

  const bob = Math.floor(tick / 14) % 2;

  if (shot.companion === 'kayam') {
    // Bamee hugs adorable olive-green triceratops กะหย่ำ on her lap!
    drawPixelGrid(ctx, PLUSHIE_KAYAM_3_HORNS, 24, 47 + bob, { scale: 1 });
  } else if (shot.companion === 'pungpui') {
    // Fluffy grey seal พุงพุ้ย with blue-eyed yellow starfish sits on lap!
    drawPixelGrid(ctx, PLUSHIE_PUNGPUI_STARFISH, 54, 44 + bob, { scale: 1 });
  } else if (shot.companion === 'both') {
    // Full 4-member family photo: Bamee + กะหย่ำ on left, Fox + พุงพุ้ย on right!
    drawPixelGrid(ctx, PLUSHIE_KAYAM_3_HORNS, 22, 47 + bob, { scale: 1 });
    drawPixelGrid(ctx, PLUSHIE_PUNGPUI_STARFISH, 58, 44 + bob, { scale: 1 });
    if (bob === 1) {
      drawPixelGrid(ctx, PROP_STARFISH_MINI, 44, 24, { scale: 1 });
    }
  }

  if (flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 248, 232, ${Math.min(0.85, flashAlpha)})`;
    ctx.fillRect(0, 0, 96, 64);
  }

  ctx.restore();
}

/**
 * Renders the complete printable 4-Cut Custom Diary Photobooth Strip (2x2 or 1x4 vertical strip)
 * cleanly onto a Canvas for preview AND high-resolution .PNG export!
 */
export function renderCustomFourCutStrip(
  canvas: HTMLCanvasElement,
  shots: readonly (CustomShotConfig | null)[],
  themeId: CustomStripTheme,
  tick = 0
): void {
  const nativeW = 148;
  const nativeH = 222;
  const scale = 4; // Exports crisp 592x888 PNG!
  canvas.width = nativeW * scale;
  canvas.height = nativeH * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;
  const theme = CUSTOM_THEME_LABELS.find((t) => t.id === themeId) ?? CUSTOM_THEME_LABELS[0];

  ctx.save();
  ctx.scale(scale, scale);

  // Film stock background
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, nativeW, nativeH);

  // 35mm Sprocket Holes down both sides
  ctx.fillStyle = theme.hole;
  for (let sy = 6; sy < nativeH - 6; sy += 10) {
    ctx.fillRect(3, sy, 5, 5);
    ctx.fillRect(nativeW - 8, sy, 5, 5);
  }

  // Top Header
  const h1 = 'DIARY';
  const h2 = '10,080 PHOTOBOOTH';
  drawPixelText(ctx, h1, Math.floor((nativeW - measurePixelText(h1, 2)) / 2), 5, theme.title, 2);
  drawPixelText(ctx, h2, Math.floor((nativeW - measurePixelText(h2, 1)) / 2), 18, theme.accent, 1);

  // Top-right heart sticker
  drawPixelGrid(ctx, PROP_HEART_AMBER, 122, 6, { scale: 1 });

  // 2x2 Panel Grid (4 custom shots!)
  const panelW = 59;
  const panelH = 74;
  const startX = 13;
  const startY = 27;
  const gap = 4;

  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const px = startX + col * (panelW + gap);
    const py = startY + row * (panelH + gap);
    const shot = shots[i] ?? null;

    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, panelW, panelH);
    ctx.clip();

    if (shot) {
      ctx.fillStyle = '#331712';
      ctx.fillRect(px, py, panelW, panelH);
      ctx.fillStyle = '#5e271b';
      ctx.fillRect(px + 8, py, panelW - 16, panelH);
      drawCustomPhotoboothShot(ctx, shot, tick + i * 7, px - 18, py + 10, 1);
    } else {
      ctx.fillStyle = themeId === 'cream' ? '#e3d6be' : '#1b1816';
      ctx.fillRect(px, py, panelW, panelH);
      const slotLbl = `0${i + 1}`;
      drawPixelText(
        ctx,
        slotLbl,
        px + Math.floor((panelW - measurePixelText(slotLbl, 2)) / 2),
        py + 31,
        themeId === 'cream' ? '#8a7a68' : '#524b44',
        2
      );
    }
    ctx.restore();

    ctx.strokeStyle = themeId === 'cream' ? 'rgba(31, 23, 20, 0.25)' : 'rgba(239, 233, 222, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, panelW - 1, panelH - 1);
  }

  // Bottom stickers (กะหย่ำ mini + popcorn + caption + พุงพุ้ย mini!)
  drawPixelGrid(ctx, PLUSHIE_KAYAM_3_HORNS, 13, 189, { scale: 1 });
  drawPixelGrid(ctx, PROP_POPCORN, 122, 193, { scale: 1 });

  const f1 = 'MY BAMEE & FOX';
  const f2 = '1Y 2M · 10,080 HRS';
  drawPixelText(ctx, f1, Math.floor((nativeW - measurePixelText(f1, 1)) / 2), 192, theme.title, 1);
  drawPixelText(ctx, f2, Math.floor((nativeW - measurePixelText(f2, 1)) / 2), 202, theme.accent, 1);

  ctx.restore();
}

export function downloadCustomFourCutStrip(
  shots: readonly (CustomShotConfig | null)[],
  themeId: CustomStripTheme
): void {
  const canvas = document.createElement('canvas');
  renderCustomFourCutStrip(canvas, shots, themeId, 14);
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = 'diary-photobooth-10080-pixel-4cut.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Draws the unlockable Bonus Family Portrait ("ครอบครัว 4 ตัว: เค้า · อ้วน · กะหย่ำ · พุงพุ้ย")
 * awarded when finding all 3 hidden starfish in the Cinema Lobby!
 */
export function renderBonusFamilyCanvas(
  canvas: HTMLCanvasElement,
  tick = 0
): void {
  const nativeW = 144;
  const nativeH = 92;
  const scale = 4; // Crisp 576x368 PNG!
  canvas.width = nativeW * scale;
  canvas.height = nativeH * scale;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.scale(scale, scale);

  // Warm theater cozy frame
  ctx.fillStyle = '#241412';
  ctx.fillRect(0, 0, nativeW, nativeH);

  // Draped crimson side curtains
  for (let x = 0; x < 24; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? '#6e231d' : '#8c3127';
    ctx.fillRect(x, 0, 4, nativeH);
    ctx.fillRect(nativeW - x - 4, 0, 4, nativeH);
  }

  // Center vignette featuring all 4 characters together!
  drawCustomPhotoboothShot(ctx, { pose: 1, companion: 'both' }, tick, 24, 14, 1);

  // Subtle gold frame & title
  ctx.strokeStyle = '#e8be63';
  ctx.lineWidth = 1;
  ctx.strokeRect(23.5, 13.5, 97, 65);

  const header = 'BONUS · 4 OF US';
  drawPixelText(ctx, header, Math.floor((nativeW - measurePixelText(header, 1)) / 2), 4, '#f5d88a', 1);

  const footer = 'BAMEE · FOX · KAYAM · PUNGPUI';
  drawPixelText(ctx, footer, Math.floor((nativeW - measurePixelText(footer, 1)) / 2), 83, '#efe9de', 1);

  // 3 collected golden starfish ornaments lining top corners
  drawPixelGrid(ctx, PROP_STARFISH_MINI, 7, 4, { scale: 1 });
  drawPixelGrid(ctx, PROP_STARFISH_MINI, nativeW - 16, 4, { scale: 1 });

  ctx.restore();
}

export function downloadBonusFamilyPng(): void {
  const canvas = document.createElement('canvas');
  renderBonusFamilyCanvas(canvas, 14);
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = '10080-hours-family-of-4-pixel.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
