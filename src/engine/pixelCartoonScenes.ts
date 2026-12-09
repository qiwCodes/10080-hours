import {
  PROP_HEART_AMBER,
  PROP_POPCORN,
  drawPhotoboothVignette,
  drawPixelGrid,
  drawPixelText,
  measurePixelText,
} from './pixelSprites';

export type CartoonMemoryId =
  | 'reel-live-4cut'
  | 'photobooth-strip'
  | 'reel-strip'
  | 'cinema-pose-1'
  | 'cinema-pose-2'
  | 'cinema-pose-3'
  | 'cinema-pose-4'
  | 'reel-poses'
  | 'mirror-1'
  | 'mirror-2'
  | 'mirror-3'
  | 'candid-parking';

/**
 * Draws the animated 4-Cut Diary Photobooth vertical film strip in crisp Pixel Art!
 * Matches real `C375214D...jpeg` and `2.mp4`: black 35mm film border, white sprocket holes,
 * "DIARY PHOTOBOOTH" top title, 2x2 grid of ALL FOUR animated poses moving simultaneously,
 * plus pixel roses, camera, smiley, and striped popcorn bucket stickers.
 */
function drawFourCutCartoonStrip(
  ctx: CanvasRenderingContext2D,
  tick: number,
  canvasW: number,
  canvasH: number,
  spotlightCycle: boolean
): void {
  // Native strip resolution: 140 x 210 -> integer scale 2 = 280 x 420 (fits 560x420 cleanly!)
  const nativeW = 140;
  const nativeH = 210;
  const scale = Math.max(1, Math.floor(Math.min(canvasW / nativeW, canvasH / nativeH)));
  const drawW = nativeW * scale;
  const drawH = nativeH * scale;
  const ox = Math.floor((canvasW - drawW) / 2);
  const oy = Math.floor((canvasH - drawH) / 2);

  ctx.fillStyle = '#12110f';
  ctx.fillRect(0, 0, canvasW, canvasH);

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  // Outer 35mm black film stock
  ctx.fillStyle = '#0d0c0b';
  ctx.fillRect(0, 0, nativeW, nativeH);

  // Subtle film edge highlight
  ctx.fillStyle = '#262320';
  ctx.fillRect(0, 0, 1, nativeH);
  ctx.fillRect(nativeW - 1, 0, 1, nativeH);

  // White 35mm sprocket holes down both sides
  ctx.fillStyle = '#efe9de';
  for (let sy = 5; sy < nativeH - 6; sy += 10) {
    ctx.fillRect(3, sy, 5, 5);
    ctx.fillRect(nativeW - 8, sy, 5, 5);
  }

  // Top Header: "DIARY" + "PHOTOBOOTH"
  const title1 = 'DIARY';
  drawPixelText(ctx, title1, Math.floor((nativeW - measurePixelText(title1, 2)) / 2), 4, '#efe9de', 2);
  const title2 = 'PHOTOBOOTH';
  drawPixelText(ctx, title2, Math.floor((nativeW - measurePixelText(title2, 1)) / 2), 16, '#aaa398', 1);

  // Top-right mini heart & retro pixel camera stickers
  drawPixelGrid(ctx, PROP_HEART_AMBER, 108, 4, { scale: 1 });
  ctx.fillStyle = '#ece8e0';
  ctx.fillRect(118, 8, 13, 9);
  ctx.fillStyle = '#2c292e';
  ctx.fillRect(119, 9, 11, 7);
  ctx.fillStyle = '#8a847a';
  ctx.fillRect(122, 10, 5, 5);
  ctx.fillStyle = '#8ecae6';
  ctx.fillRect(124, 12, 2, 2);

  // 2x2 Panel Grid (each panel is 56 x 76 native px, clipped cleanly!)
  // We render our rich 96x64 Diary Photobooth scene centered in each panel!
  const panelW = 56;
  const panelH = 74;
  const startX = 12;
  const startY = 24;
  const gap = 4;
  const activeSpotlight = Math.floor(tick / 14) % 4;

  const panels: { pose: 0 | 1 | 2 | 3; col: number; row: number }[] = [
    { pose: 0, col: 0, row: 0 },
    { pose: 1, col: 1, row: 0 },
    { pose: 2, col: 0, row: 1 },
    { pose: 3, col: 1, row: 1 },
  ];

  for (const p of panels) {
    const px = startX + p.col * (panelW + gap);
    const py = startY + p.row * (panelH + gap);

    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, panelW, panelH);
    ctx.clip();

    // Draw warm cinema backdrop filling top portion of portrait panel
    ctx.fillStyle = '#331712';
    ctx.fillRect(px, py, panelW, panelH);
    ctx.fillStyle = '#5e271b';
    ctx.fillRect(px + 8, py, panelW - 16, panelH);

    // Draw our crisp hand-coded pose centered horizontally inside panel (96x64 shifted to focus on couple!)
    const flash = spotlightCycle && activeSpotlight === p.pose && tick % 14 < 2 ? 0.35 : 0;
    drawPhotoboothVignette(ctx, p.pose, tick + p.pose * 9, px - 20, py + 10, 1, flash);

    // Dim non-active panels gently only in spotlight-strip mode
    if (spotlightCycle && activeSpotlight !== p.pose) {
      ctx.fillStyle = 'rgba(13, 12, 11, 0.25)';
      ctx.fillRect(px, py, panelW, panelH);
    }
    ctx.restore();

    // Crisp hairline around each film frame
    ctx.strokeStyle =
      spotlightCycle && activeSpotlight === p.pose ? '#e07a3d' : 'rgba(239, 233, 222, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px + 0.5, py + 0.5, panelW - 1, panelH - 1);
  }

  // Left edge sticker: tiny pixel rose bouquet (matching Diary Photobooth strip!)
  ctx.fillStyle = '#223a30';
  ctx.fillRect(5, 86, 12, 14);
  ctx.fillStyle = '#3a5f4e';
  ctx.fillRect(6, 87, 10, 12);
  ctx.fillStyle = '#c94938';
  ctx.fillRect(7, 88, 3, 3);
  ctx.fillRect(11, 88, 3, 3);
  ctx.fillRect(9, 91, 3, 3);
  ctx.fillStyle = '#f5d88a';
  ctx.fillRect(9, 97, 3, 4);

  // Bottom-left smiley sticker
  ctx.fillStyle = '#ece8e0';
  ctx.fillRect(11, 182, 12, 12);
  ctx.fillStyle = '#191412';
  ctx.fillRect(14, 185, 2, 2);
  ctx.fillRect(18, 185, 2, 2);
  ctx.fillRect(14, 189, 6, 1);
  ctx.fillRect(13, 188, 1, 1);
  ctx.fillRect(20, 188, 1, 1);

  // Bottom-right popcorn bucket sticker
  drawPixelGrid(ctx, PROP_POPCORN, 114, 181, { scale: 2 });

  // Bottom footer caption: "A FILM BY DIARY"
  const f1 = 'A FILM BY';
  const f2 = 'DIARY 10,080';
  drawPixelText(ctx, f1, Math.floor((nativeW - measurePixelText(f1, 1)) / 2), 184, '#aaa398', 1);
  drawPixelText(ctx, f2, Math.floor((nativeW - measurePixelText(f2, 1)) / 2), 193, '#e07a3d', 1);

  ctx.restore();
}

/**
 * Draws the animated Pixel Art Cartoon of the Mall Curved Red Mirror Selfies!
 * Faithfully depicts `270C2D9A...`, `4E8A6B2B...`, `811CC7C3...`:
 * - Photobooth shop hallway with wood plank strip, white booth wall, prop shelves, white feather boa
 * - Bamee front-center in black beret + sky-blue ribbon + white Thai uni blouse holding her white iPhone
 * - Fox right behind her in orange Nick Wilde fox hat holding up both sage-green floppy paws
 * - Variant 2 (mirror-3): Fox turns his head sideways to gaze lovingly down at Bamee + floating heart!
 * - Curved red mirror rim with "I LOOK REALLY GOOD TODAY" + colorful headbands on props table!
 */
export function drawMirrorSelfieCartoon(
  ctx: CanvasRenderingContext2D,
  variant: 0 | 1 | 2,
  tick: number,
  canvasW: number,
  canvasH: number
): void {
  const nativeW = 90;
  const nativeH = 110;
  const scale = Math.max(1, Math.floor(Math.min(canvasW / nativeW, canvasH / nativeH)));
  const drawW = nativeW * scale;
  const drawH = nativeH * scale;
  const ox = Math.floor((canvasW - drawW) / 2);
  const oy = Math.floor((canvasH - drawH) / 2);

  ctx.fillStyle = '#12110f';
  ctx.fillRect(0, 0, canvasW, canvasH);

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  const bob = Math.floor(tick / 16) % 2;
  const blink = tick % 56 > 52;

  // 1. Mall / Photobooth Studio Background (Cool daylight slate & white wall + warm wood strip!)
  ctx.fillStyle = '#535b66'; // ceiling / back corridor
  ctx.fillRect(0, 0, nativeW, 30);
  // Bright overhead shop ceiling LED light bars
  ctx.fillStyle = '#dce5ee';
  ctx.fillRect(8, 5, 16, 2);
  ctx.fillRect(62, 4, 20, 2);

  // Tile floor + warm wooden walkway plank strip in center
  ctx.fillStyle = '#737a84';
  ctx.fillRect(0, 26, nativeW, 64);
  ctx.fillStyle = '#a38768';
  ctx.fillRect(16, 30, 28, 58);
  ctx.fillStyle = '#b59978';
  ctx.fillRect(20, 30, 10, 58);

  // White studio booth cube behind them
  ctx.fillStyle = '#d9dfe6';
  ctx.fillRect(34, 8, 34, 52);
  ctx.fillStyle = '#c2cad4';
  ctx.fillRect(34, 8, 4, 52);

  // Prop shelf on far right
  ctx.fillStyle = '#2d3138';
  ctx.fillRect(72, 16, 18, 40);
  for (let sy = 22; sy < 54; sy += 8) {
    ctx.fillStyle = '#8b949e';
    ctx.fillRect(74, sy, 14, 2);
    ctx.fillStyle = '#e07a3d';
    ctx.fillRect(76, sy - 3, 4, 3);
    ctx.fillStyle = '#8ecae6';
    ctx.fillRect(82, sy - 3, 4, 3);
  }

  // Fluffy white feather boa hanging on far left
  ctx.fillStyle = '#ece8e0';
  ctx.fillRect(0, 38, 10, 26);
  ctx.fillStyle = '#d6cfc2';
  ctx.fillRect(2, 42, 6, 20);

  // 2. FOX (เค้า) standing behind Bamee's right shoulder in full Nick Wilde orange fox hat!
  const fx = 46;
  const fy = 18 + (variant === 1 ? bob : 0);

  // Pointed Nick Wilde Fox Ears
  ctx.fillStyle = '#191412';
  ctx.fillRect(fx + 3, fy - 5, 5, 6);
  ctx.fillRect(fx + 16, fy - 5, 5, 6);
  ctx.fillStyle = '#e07a3d';
  ctx.fillRect(fx + 4, fy - 4, 3, 5);
  ctx.fillRect(fx + 17, fy - 4, 3, 5);
  ctx.fillStyle = '#f6dfc0';
  ctx.fillRect(fx + 5, fy - 2, 1, 2);
  ctx.fillRect(fx + 18, fy - 2, 1, 2);

  // Orange Fox Plush Hood + sleepy fox face on top
  ctx.fillStyle = '#191412';
  ctx.fillRect(fx + 2, fy, 20, 17);
  ctx.fillStyle = '#e07a3d';
  ctx.fillRect(fx + 3, fy + 1, 18, 15);
  ctx.fillStyle = '#f6dfc0';
  ctx.fillRect(fx + 7, fy + 3, 10, 3);
  ctx.fillStyle = '#191412';
  ctx.fillRect(fx + 8, fy + 4, 2, 1);
  ctx.fillRect(fx + 14, fy + 4, 2, 1);

  // Dark bangs & face
  ctx.fillStyle = '#262123';
  ctx.fillRect(fx + 5, fy + 7, 14, 5);
  ctx.fillStyle = '#f8d8c0';
  ctx.fillRect(fx + 6, fy + 11, 12, 9);

  // Fox eyes: in variant 2 ("แอบมองอ้วน"), Fox looks warmly sideways-left down at Bamee!!
  ctx.fillStyle = '#191412';
  if (variant === 2) {
    ctx.fillRect(fx + 7, fy + 14, 2, 2);
    ctx.fillRect(fx + 12, fy + 14, 2, 2);
    ctx.fillStyle = '#e39684';
    ctx.fillRect(fx + 6, fy + 16, 2, 1);
    ctx.fillRect(fx + 14, fy + 16, 2, 1);
    // Warm floating pixel heart while gazing at Bamee!
    if (bob === 1) {
      drawPixelGrid(ctx, PROP_HEART_AMBER, fx - 4, fy + 4, { scale: 1 });
    }
  } else if (blink) {
    ctx.fillRect(fx + 8, fy + 14, 2, 1);
    ctx.fillRect(fx + 14, fy + 14, 2, 1);
  } else {
    ctx.fillRect(fx + 8, fy + 13, 2, 2);
    ctx.fillRect(fx + 14, fy + 13, 2, 2);
  }
  // Gentle smile
  ctx.fillStyle = '#c48674';
  ctx.fillRect(fx + 10, fy + 17, 4, 1);

  // White graphic tee + crossbody bag strap
  ctx.fillStyle = '#191412';
  ctx.fillRect(fx + 2, fy + 20, 22, 28);
  ctx.fillStyle = '#f5f1e9';
  ctx.fillRect(fx + 3, fy + 21, 20, 26);
  // Chest photo graphic print on white tee
  ctx.fillStyle = '#3b3532';
  ctx.fillRect(fx + 9, fy + 27, 7, 9);
  ctx.fillStyle = '#e07a3d';
  ctx.fillRect(fx + 10, fy + 28, 5, 4);
  // Black crossbody strap on right shoulder
  ctx.fillStyle = '#25262c';
  ctx.fillRect(fx + 20, fy + 21, 3, 20);

  // Floppy Sage-Green Fox Paws held up by Fox's hands!
  ctx.fillStyle = '#191412';
  ctx.fillRect(fx + 2, fy + 15, 5, 16);
  ctx.fillRect(fx + 17, fy + 15, 5, 16);
  ctx.fillStyle = '#9cb58c';
  ctx.fillRect(fx + 3, fy + 16, 3, 12);
  ctx.fillRect(fx + 18, fy + 16, 3, 12);
  // Orange paw tips + hands holding them
  ctx.fillStyle = '#e07a3d';
  ctx.fillRect(fx + 3, fy + 27, 3, 3);
  ctx.fillRect(fx + 18, fy + 27, 3, 3);
  ctx.fillStyle = '#f8d8c0';
  ctx.fillRect(fx + 4, fy + 28, 4, 3);
  ctx.fillRect(fx + 15, fy + 28, 4, 3);

  // Dark pants
  ctx.fillStyle = '#2c292e';
  ctx.fillRect(fx + 4, fy + 47, 17, 22);

  // 3. BAMEE (อ้วน) standing front-center holding up her white iPhone taking the selfie!
  const bx = 22;
  const by = 30 + (variant === 0 ? bob : 0);

  // Pom-pom + Black Beret + Sky-Blue Ribbons
  ctx.fillStyle = '#191412';
  ctx.fillRect(bx + 9, by - 3, 6, 4);
  ctx.fillStyle = '#ece8e0';
  ctx.fillRect(bx + 10, by - 2, 4, 2);

  ctx.fillStyle = '#191412';
  ctx.fillRect(bx + 3, by, 18, 8);
  ctx.fillStyle = '#25262c';
  ctx.fillRect(bx + 4, by + 1, 16, 6);
  ctx.fillStyle = '#3e404a';
  ctx.fillRect(bx + 6, by + 1, 12, 2);

  // Cascading sky-blue ribbons on both sides of beret
  ctx.fillStyle = '#8ecae6';
  ctx.fillRect(bx + 2, by + 3, 3, 9);
  ctx.fillRect(bx + 19, by + 3, 3, 9);
  ctx.fillStyle = '#589ec2';
  ctx.fillRect(bx + 2, by + 10, 3, 3);
  ctx.fillRect(bx + 19, by + 10, 3, 3);

  // Dark bob hair & warm smiling face
  ctx.fillStyle = '#262123';
  ctx.fillRect(bx + 4, by + 6, 16, 16);
  ctx.fillStyle = '#f8d8c0';
  ctx.fillRect(bx + 6, by + 9, 12, 11);
  ctx.fillStyle = '#262123';
  ctx.fillRect(bx + 6, by + 8, 12, 2);
  ctx.fillRect(bx + 6, by + 10, 2, 2);
  ctx.fillRect(bx + 16, by + 10, 2, 2);

  // Bamee's eyes peeking right above the iPhone!
  ctx.fillStyle = '#191412';
  if (blink) {
    ctx.fillRect(bx + 8, by + 12, 2, 1);
    ctx.fillRect(bx + 14, by + 12, 2, 1);
  } else if (variant === 1) {
    // Cute playful wink in mirror #2
    ctx.fillRect(bx + 8, by + 12, 2, 2);
    ctx.fillRect(bx + 14, by + 13, 2, 1);
  } else {
    ctx.fillRect(bx + 8, by + 12, 2, 2);
    ctx.fillRect(bx + 14, by + 12, 2, 2);
  }
  ctx.fillStyle = '#e39684';
  ctx.fillRect(bx + 7, by + 15, 2, 1);
  ctx.fillRect(bx + 15, by + 15, 2, 1);

  // Crisp White Thai University Blouse + silver buttons + dark pleated skirt
  ctx.fillStyle = '#191412';
  ctx.fillRect(bx + 2, by + 22, 20, 23);
  ctx.fillStyle = '#f5f1e9';
  ctx.fillRect(bx + 3, by + 23, 18, 21);
  // Collar & tiny silver buttons
  ctx.fillStyle = '#d6cfc2';
  ctx.fillRect(bx + 11, by + 24, 2, 19);
  ctx.fillStyle = '#8b949e';
  ctx.fillRect(bx + 11, by + 29, 2, 1);
  ctx.fillRect(bx + 11, by + 34, 2, 1);
  ctx.fillRect(bx + 11, by + 39, 2, 1);
  // Dark pleated skirt
  ctx.fillStyle = '#25262c';
  ctx.fillRect(bx + 4, by + 44, 16, 13);

  // Bamee's arms holding up her White iPhone (with dual camera lenses + shutter glint!)
  ctx.fillStyle = '#f8d8c0';
  ctx.fillRect(bx + 1, by + 21, 7, 4);
  ctx.fillRect(bx + 16, by + 21, 7, 4);
  // White iPhone body
  ctx.fillStyle = '#191412';
  ctx.fillRect(bx + 8, by + 16, 9, 13);
  ctx.fillStyle = '#f5f1e9';
  ctx.fillRect(bx + 9, by + 17, 7, 11);
  // Dual camera bump + gentle glint
  ctx.fillStyle = '#d6cfc2';
  ctx.fillRect(bx + 12, by + 18, 3, 4);
  ctx.fillStyle = tick % 24 < 3 ? '#f7e5b7' : '#262123';
  ctx.fillRect(bx + 13, by + 18, 1, 1);
  ctx.fillRect(bx + 13, by + 20, 1, 1);

  // 4. Foreground Props Table with Colorful Headbands + Red Curved Mirror Base!
  ctx.fillStyle = '#efe9de';
  ctx.fillRect(0, 84, nativeW, 14);
  // Cute headband props arranged across the bottom table (matching real mirror photos!)
  ctx.fillStyle = '#25262c';
  ctx.fillRect(4, 83, 12, 8); // black lace ears
  ctx.fillStyle = '#8ecae6';
  ctx.fillRect(20, 82, 12, 7); // sky-blue bow headband
  ctx.fillStyle = '#c94938';
  ctx.fillRect(38, 79, 8, 13); // tall red ribbon
  ctx.fillStyle = '#e4ac5c';
  ctx.fillRect(54, 83, 10, 8); // leopard ears
  ctx.fillStyle = '#191412';
  ctx.fillRect(56, 85, 2, 2);
  ctx.fillRect(60, 87, 2, 2);
  ctx.fillStyle = '#25262c';
  ctx.fillRect(72, 81, 11, 10); // dark cat ears

  // Red curved mirror bottom edge strip
  ctx.fillStyle = '#8c2c20';
  ctx.fillRect(0, 96, nativeW, 14);
  ctx.fillStyle = '#b83c2e';
  ctx.fillRect(0, 98, nativeW, 10);
  const quote = 'I LOOK GOOD TODAY';
  drawPixelText(
    ctx,
    quote,
    Math.floor((nativeW - measurePixelText(quote, 1)) / 2),
    101,
    '#f5e5c8',
    1
  );

  ctx.restore();
}

/**
 * Draws the animated Pixel Art Cartoon of `C4605D03...jpeg` (Candid Parking Garage shot):
 * Overhead fluorescent ceiling strip, concrete floor with painted directional arrow & red-white curb,
 * and adorable top-down candid Pixel portrait of Bamee in white uni blouse & brown belt.
 */
function drawParkingCandidCartoon(
  ctx: CanvasRenderingContext2D,
  tick: number,
  canvasW: number,
  canvasH: number
): void {
  const nativeW = 90;
  const nativeH = 110;
  const scale = Math.max(1, Math.floor(Math.min(canvasW / nativeW, canvasH / nativeH)));
  const drawW = nativeW * scale;
  const drawH = nativeH * scale;
  const ox = Math.floor((canvasW - drawW) / 2);
  const oy = Math.floor((canvasH - drawH) / 2);

  ctx.fillStyle = '#12110f';
  ctx.fillRect(0, 0, canvasW, canvasH);

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);

  const sway = Math.floor(tick / 20) % 2;

  // Concrete parking garage ceiling & floor
  ctx.fillStyle = '#5e5c58';
  ctx.fillRect(0, 0, nativeW, 38);
  ctx.fillStyle = '#848078';
  ctx.fillRect(0, 38, nativeW, 72);
  ctx.fillStyle = '#99948b';
  ctx.fillRect(16, 38, 42, 72);

  // Bright angled ceiling fluorescent light tube
  const lightCol = tick % 40 === 0 ? '#d8e4ec' : '#f5f8fa';
  ctx.fillStyle = lightCol;
  for (let i = 0; i < 24; i++) {
    ctx.fillRect(22 - Math.floor(i * 0.4), i, 4, 2);
  }

  // Far back wall + red-and-white curb stripe
  ctx.fillStyle = '#a8a49c';
  ctx.fillRect(0, 28, 36, 16);
  for (let cx = 0; cx < 36; cx += 6) {
    ctx.fillStyle = (cx / 6) % 2 === 0 ? '#c94938' : '#efe9de';
    ctx.fillRect(cx, 44, 6, 3);
  }

  // Painted white arrow on garage floor
  ctx.fillStyle = '#e5e0d8';
  ctx.fillRect(8, 56, 12, 3);
  ctx.fillRect(6, 57, 3, 2);
  ctx.fillRect(10, 54, 3, 2);
  ctx.fillRect(10, 59, 3, 2);

  // Adorable top-down candid portrait of Bamee looking shyly down
  const px = 26;
  const py = 20 + sway;

  // Fluffy dark bob hair crown (large top-down perspective!)
  ctx.fillStyle = '#191412';
  ctx.fillRect(px + 8, py, 34, 34);
  ctx.fillStyle = '#262123';
  ctx.fillRect(px + 10, py + 2, 30, 30);
  // Warm ceiling light halo sheen across top of hair
  ctx.fillStyle = '#594f4d';
  ctx.fillRect(px + 15, py + 4, 14, 7);
  ctx.fillStyle = '#7a6c68';
  ctx.fillRect(px + 18, py + 6, 8, 3);

  // Soft cheeks & shy downcast eyes peeking below bangs
  ctx.fillStyle = '#f8d8c0';
  ctx.fillRect(px + 14, py + 21, 20, 17);
  // Swept wispy bangs across forehead
  ctx.fillStyle = '#262123';
  ctx.fillRect(px + 14, py + 19, 20, 5);
  ctx.fillRect(px + 22, py + 23, 3, 8);
  ctx.fillRect(px + 14, py + 23, 3, 9);
  ctx.fillRect(px + 31, py + 23, 3, 10);
  // Shy closed/downcast eyes + gentle pink-peach lip
  ctx.fillStyle = '#191412';
  ctx.fillRect(px + 17, py + 29, 4, 1);
  ctx.fillRect(px + 27, py + 29, 4, 1);
  ctx.fillStyle = '#e39684';
  ctx.fillRect(px + 21, py + 34, 6, 2);

  // White Thai uni blouse shoulders + silver buttons + brown leather belt + black skirt
  ctx.fillStyle = '#191412';
  ctx.fillRect(px + 10, py + 39, 36, 34);
  ctx.fillStyle = '#f5f1e9';
  ctx.fillRect(px + 12, py + 40, 32, 30);
  ctx.fillStyle = '#d6cfc2';
  ctx.fillRect(px + 24, py + 41, 3, 28);
  // Silver uni pin & buttons
  ctx.fillStyle = '#8b949e';
  ctx.fillRect(px + 17, py + 46, 3, 3);
  ctx.fillRect(px + 24, py + 50, 3, 2);
  ctx.fillRect(px + 24, py + 58, 3, 2);
  // Brown leather uni belt & dark skirt
  ctx.fillStyle = '#6b4228';
  ctx.fillRect(px + 15, py + 69, 26, 5);
  ctx.fillStyle = '#b5b0a8';
  ctx.fillRect(px + 21, py + 69, 5, 5);
  ctx.fillStyle = '#232226';
  ctx.fillRect(px + 16, py + 74, 24, 16);

  // Tiny caption bottom-left
  drawPixelText(ctx, 'AFTER CREDITS', 6, 101, '#efe9de', 1);

  ctx.restore();
}

/**
 * Unified dispatcher turning ANY of the 12 couple memories (photos or videos)
 * into its dedicated, hand-coded animated Pixel Art Cartoon scene!
 */
export function renderPixelCartoonMemory(
  ctx: CanvasRenderingContext2D,
  memoryId: string,
  tick: number,
  canvasW: number,
  canvasH: number
): void {
  ctx.imageSmoothingEnabled = false;

  if (memoryId === 'reel-live-4cut' || memoryId === 'photobooth-strip') {
    drawFourCutCartoonStrip(ctx, tick, canvasW, canvasH, false);
    return;
  }
  if (memoryId === 'reel-strip') {
    drawFourCutCartoonStrip(ctx, tick, canvasW, canvasH, true);
    return;
  }
  if (memoryId === 'mirror-1') {
    drawMirrorSelfieCartoon(ctx, 0, tick, canvasW, canvasH);
    return;
  }
  if (memoryId === 'mirror-2') {
    drawMirrorSelfieCartoon(ctx, 1, tick, canvasW, canvasH);
    return;
  }
  if (memoryId === 'mirror-3') {
    drawMirrorSelfieCartoon(ctx, 2, tick, canvasW, canvasH);
    return;
  }
  if (memoryId === 'candid-parking') {
    drawParkingCandidCartoon(ctx, tick, canvasW, canvasH);
    return;
  }

  // Cinema poses 1-4 & Cinema Flipbook (reel-poses)
  ctx.fillStyle = '#12110f';
  ctx.fillRect(0, 0, canvasW, canvasH);

  const nativeW = 96;
  const nativeH = 64;
  const scale = Math.max(1, Math.floor(Math.min(canvasW / nativeW, canvasH / nativeH)));
  const drawW = nativeW * scale;
  const drawH = nativeH * scale;
  const ox = Math.floor((canvasW - drawW) / 2);
  const oy = Math.floor((canvasH - drawH) / 2);

  let poseIndex: 0 | 1 | 2 | 3 = 0;
  let flashAlpha = 0;

  if (memoryId === 'cinema-pose-1') poseIndex = 0;
  else if (memoryId === 'cinema-pose-2') poseIndex = 1;
  else if (memoryId === 'cinema-pose-3') poseIndex = 2;
  else if (memoryId === 'cinema-pose-4') poseIndex = 3;
  else {
    // reel-poses flipbook cycles 0 -> 1 -> 2 -> 3 with crisp camera shutter flash!
    const cycleLen = 22;
    poseIndex = (Math.floor(tick / cycleLen) % 4) as 0 | 1 | 2 | 3;
    const within = tick % cycleLen;
    if (within < 3) flashAlpha = (3 - within) * 0.2;
  }

  drawPhotoboothVignette(ctx, poseIndex, tick, ox, oy, scale, flashAlpha);
}
