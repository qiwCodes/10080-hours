import { COUPLE, TOTAL_HOURS } from '../data/story';
import {
  BAMEE_SPRITES,
  FOX_SPRITES,
  PLUSHIE_KAYAM_3_HORNS,
  PLUSHIE_PUNGPUI_STARFISH,
  PROP_HEART_AMBER,
  PROP_POPCORN,
  drawPixelGrid,
} from './pixelSprites';

/**
 * Draws the classic scalloped cinema theater ticket silhouette with:
 * - 5 semi-circular punch notches on both far-left and far-right edges
 * - 2 semi-circular tear-off notches at top and bottom of the stub perforation line
 */
function traceScallopedTicketPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  stubX: number
): void {
  const notchR = 14;
  const edgeNotches = 5;
  const edgeStep = h / (edgeNotches + 1);

  ctx.beginPath();
  ctx.moveTo(x, y);

  // Top edge -> stub top cutout -> top-right corner
  ctx.lineTo(stubX - notchR, y);
  ctx.arc(stubX, y, notchR, Math.PI, 0, true);
  ctx.lineTo(x + w, y);

  // Right scalloped edge (5 inward half-circles)
  for (let i = 1; i <= edgeNotches; i++) {
    const ny = y + edgeStep * i;
    ctx.lineTo(x + w, ny - notchR);
    ctx.arc(x + w, ny, notchR, -Math.PI / 2, Math.PI / 2, true);
  }
  ctx.lineTo(x + w, y + h);

  // Bottom edge -> stub bottom cutout -> bottom-left corner
  ctx.lineTo(stubX + notchR, y + h);
  ctx.arc(stubX, y + h, notchR, 0, Math.PI, true);
  ctx.lineTo(x, y + h);

  // Left scalloped edge (5 inward half-circles going upward)
  for (let i = edgeNotches; i >= 1; i--) {
    const ny = y + edgeStep * i;
    ctx.lineTo(x, ny + notchR);
    ctx.arc(x, ny, notchR, Math.PI / 2, -Math.PI / 2, true);
  }

  ctx.closePath();
}

function drawTheaterCurtainSide(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  side: 'left' | 'right'
): void {
  const dir = side === 'left' ? 1 : -1;
  const anchorX = side === 'left' ? x : x;
  const tieY = y + Math.round(h * 0.56);

  // Layered scalloped draped velvet pleats (matching vintage crimson theater ticket reference!)
  const folds = [
    { topW: 150, tieW: 72, botW: 118, color: '#781c22' },
    { topW: 124, tieW: 58, botW: 94, color: '#9c282b' },
    { topW: 94, tieW: 44, botW: 72, color: '#b63532' },
    { topW: 64, tieW: 30, botW: 48, color: '#8f2226' },
    { topW: 36, tieW: 18, botW: 26, color: '#c44239' },
  ];

  for (const f of folds) {
    ctx.beginPath();
    ctx.moveTo(anchorX, y);
    ctx.lineTo(anchorX + dir * f.topW, y);
    ctx.quadraticCurveTo(
      anchorX + dir * (f.topW * 0.92),
      y + h * 0.34,
      anchorX + dir * f.tieW,
      tieY
    );
    ctx.quadraticCurveTo(
      anchorX + dir * (f.botW * 0.85),
      y + h * 0.78,
      anchorX + dir * f.botW,
      y + h
    );
    ctx.lineTo(anchorX, y + h);
    ctx.closePath();
    ctx.fillStyle = f.color;
    ctx.fill();
  }

  // Golden rope tieback & hanging vintage tassel!
  const knotX = anchorX + dir * 70;
  ctx.strokeStyle = '#e8be63';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(anchorX, tieY);
  ctx.lineTo(knotX, tieY);
  ctx.stroke();

  // Hanging tassel cords
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(knotX, tieY);
  ctx.lineTo(knotX - dir * 6, tieY + 34);
  ctx.moveTo(knotX, tieY);
  ctx.lineTo(knotX + dir * 10, tieY + 42);
  ctx.stroke();

  // Tassel skirts
  const drawTassel = (tx: number, ty: number) => {
    ctx.fillStyle = '#c9973c';
    ctx.beginPath();
    ctx.arc(tx, ty, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8be63';
    ctx.beginPath();
    ctx.moveTo(tx - 3, ty + 2);
    ctx.lineTo(tx + 3, ty + 2);
    ctx.lineTo(tx + 9, ty + 28);
    ctx.lineTo(tx - 9, ty + 28);
    ctx.closePath();
    ctx.fill();
    // Subtle tassel comb lines
    ctx.strokeStyle = '#b8822d';
    ctx.lineWidth = 1;
    for (let dx = -5; dx <= 5; dx += 3) {
      ctx.beginPath();
      ctx.moveTo(tx + dx * 0.4, ty + 6);
      ctx.lineTo(tx + dx, ty + 27);
      ctx.stroke();
    }
  };
  drawTassel(knotX - dir * 6, tieY + 34);
  drawTassel(knotX + dir * 10, tieY + 42);
}

function drawMinimalStubIcon(
  ctx: CanvasRenderingContext2D,
  kind: 'calendar' | 'clock' | 'guests' | 'screen',
  x: number,
  y: number
): void {
  ctx.save();
  ctx.strokeStyle = '#3d2c26';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (kind === 'calendar') {
    ctx.strokeRect(x, y + 2, 16, 13);
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x + 16, y + 6);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 4, y + 4);
    ctx.moveTo(x + 12, y);
    ctx.lineTo(x + 12, y + 4);
    ctx.stroke();
  } else if (kind === 'clock') {
    ctx.beginPath();
    ctx.arc(x + 8, y + 8, 7.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 4);
    ctx.lineTo(x + 8, y + 8);
    ctx.lineTo(x + 11.5, y + 10);
    ctx.stroke();
  } else if (kind === 'guests') {
    ctx.beginPath();
    ctx.arc(x + 5.5, y + 5, 3, 0, Math.PI * 2);
    ctx.arc(x + 11.5, y + 5.5, 2.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 1, y + 14);
    ctx.quadraticCurveTo(x + 5.5, y + 9, x + 10, y + 14);
    ctx.moveTo(x + 9, y + 14);
    ctx.quadraticCurveTo(x + 12, y + 10, x + 15.5, y + 14);
    ctx.stroke();
  } else {
    ctx.strokeRect(x + 1, y + 2, 14, 11);
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 15);
    ctx.lineTo(x + 11, y + 15);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Generates a Vintage Scalloped Crimson-Curtain & Cream-Stub Cinema Ticket PNG
 * combining the classic theater ticket silhouette with our hand-coded Pixel Art sprites.
 */
export function renderKeepsakeTicketCanvas(canvas: HTMLCanvasElement): void {
  const W = 960;
  const H = 420;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep warm cinema mat background
  ctx.fillStyle = '#12110f';
  ctx.fillRect(0, 0, W, H);

  const tx = 28;
  const ty = 26;
  const tw = W - 56;
  const th = H - 52;
  const stubX = tx + 616;

  // Soft neutral drop shadow beneath scalloped ticket
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  traceScallopedTicketPath(ctx, tx, ty, tw, th, stubX);
  ctx.fillStyle = '#47151c';
  ctx.fill();
  ctx.restore();

  // Clip all artwork neatly inside the scalloped ticket shape!
  ctx.save();
  traceScallopedTicketPath(ctx, tx, ty, tw, th, stubX);
  ctx.clip();

  // ============================================================================
  // LEFT MAIN TICKET BODY — Deep Velvet Theater Stage + Crimson Draped Curtains
  // ============================================================================
  ctx.fillStyle = '#45141b';
  ctx.fillRect(tx, ty, stubX - tx, th);

  // Subtle gold inner border rectangle inside stage area (Ref 3 detail)
  ctx.strokeStyle = 'rgba(232, 190, 99, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(tx + 22, ty + 16, stubX - tx - 44, th - 32);

  // Left & Right draped crimson theater curtains with golden tiebacks & tassels (Ref 2!)
  drawTheaterCurtainSide(ctx, tx, ty, th, 'left');
  drawTheaterCurtainSide(ctx, stubX, ty, th, 'right');

  // Center stage focal area
  const stageCenterX = tx + Math.round((stubX - tx) / 2);

  // Hand-coded Pixel Art Centerpiece: Bamee & Fox + Kayam & Pungpui + Popcorn Bucket!
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  drawPixelGrid(ctx, PLUSHIE_KAYAM_3_HORNS, stageCenterX - 114, ty + 62, { scale: 2 });
  drawPixelGrid(ctx, BAMEE_SPRITES.happy, stageCenterX - 66, ty + 34, { scale: 3 });
  drawPixelGrid(ctx, PROP_HEART_AMBER, stageCenterX - 10, ty + 28, { scale: 3 });
  drawPixelGrid(ctx, FOX_SPRITES.happy, stageCenterX + 18, ty + 34, { scale: 3, flipX: true });
  drawPixelGrid(ctx, PLUSHIE_PUNGPUI_STARFISH, stageCenterX + 80, ty + 58, { scale: 2 });
  drawPixelGrid(ctx, PROP_POPCORN, stageCenterX - 12, ty + 76, { scale: 2 });
  ctx.restore();

  // Ornate gold flourish rule above headline (Ref 2 signature!)
  const ruleY1 = ty + 132;
  ctx.strokeStyle = '#e8be63';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(stageCenterX - 118, ruleY1);
  ctx.lineTo(stageCenterX - 18, ruleY1);
  ctx.moveTo(stageCenterX + 18, ruleY1);
  ctx.lineTo(stageCenterX + 118, ruleY1);
  ctx.stroke();
  ctx.fillStyle = '#e8be63';
  ctx.beginPath();
  ctx.arc(stageCenterX - 122, ruleY1, 3, 0, Math.PI * 2);
  ctx.arc(stageCenterX + 122, ruleY1, 3, 0, Math.PI * 2);
  ctx.fill();
  // Small center diamond crest
  ctx.beginPath();
  ctx.moveTo(stageCenterX, ruleY1 - 7);
  ctx.lineTo(stageCenterX + 7, ruleY1);
  ctx.lineTo(stageCenterX, ruleY1 + 7);
  ctx.lineTo(stageCenterX - 7, ruleY1);
  ctx.closePath();
  ctx.fill();

  // Center Theater Typography
  ctx.textAlign = 'center';

  ctx.fillStyle = '#e8be63';
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText('DIARY CINEMA · ADMIT TWO', stageCenterX, ty + 166);

  ctx.fillStyle = '#faf4e8';
  ctx.font = '600 50px "IBM Plex Mono", monospace';
  ctx.fillText(`${TOTAL_HOURS.toLocaleString('en-US')} HOURS`, stageCenterX, ty + 224);

  ctx.fillStyle = '#e8be63';
  ctx.font = '500 18px "IBM Plex Sans Thai", sans-serif';
  ctx.fillText(
    `ครบรอบ ${COUPLE.milestoneLabel} · ${COUPLE.recipientName.toUpperCase()} & FOX`,
    stageCenterX,
    ty + 262
  );

  // Lower symmetric gold flourish rule
  const ruleY2 = ty + 286;
  ctx.strokeStyle = '#e8be63';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(stageCenterX - 110, ruleY2);
  ctx.lineTo(stageCenterX - 14, ruleY2);
  ctx.moveTo(stageCenterX + 14, ruleY2);
  ctx.lineTo(stageCenterX + 110, ruleY2);
  ctx.stroke();
  ctx.fillStyle = '#e8be63';
  ctx.beginPath();
  ctx.arc(stageCenterX, ruleY2, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e3d6c1';
  ctx.font = '400 14px "IBM Plex Sans Thai", sans-serif';
  ctx.fillText(`จาก${COUPLE.senderCall}ถึง${COUPLE.recipientCall} · ${COUPLE.mirrorQuote}`, stageCenterX, ty + 322);

  // ============================================================================
  // RIGHT TEAR-OFF STUB — Warm Vintage Cream Paper (Ref 2 & Ref 3!)
  // ============================================================================
  const stubW = tx + tw - stubX;
  const stubCenterX = stubX + Math.round(stubW / 2);

  ctx.fillStyle = '#f7eedd';
  ctx.fillRect(stubX, ty, stubW, th);

  // Subtle paper-grain edge tint along perforation seam
  ctx.fillStyle = 'rgba(71, 21, 28, 0.08)';
  ctx.fillRect(stubX, ty, 6, th);

  // Crisp dark dashed tear-off perforation line
  ctx.strokeStyle = '#2d1c19';
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(stubX, ty + 18);
  ctx.lineTo(stubX, ty + th - 18);
  ctx.stroke();
  ctx.setLineDash([]);

  // Stacked Vintage Stub Title: "CINEMA / TICKET"
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1f1714';
  ctx.font = '600 28px "IBM Plex Mono", monospace';
  ctx.fillText('CINEMA', stubCenterX - 4, ty + 56);
  ctx.fillText('TICKET', stubCenterX - 4, ty + 88);

  // Gold horizontal divider with center dot (Ref 2 signature)
  const stubRuleY = ty + 106;
  ctx.strokeStyle = '#d4a348';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(stubX + 26, stubRuleY);
  ctx.lineTo(stubX + stubW - 34, stubRuleY);
  ctx.stroke();
  ctx.fillStyle = '#d4a348';
  ctx.beginPath();
  ctx.arc(stubCenterX - 4, stubRuleY, 4, 0, Math.PI * 2);
  ctx.fill();

  // Structured Ticket Metadata Rows with crisp icons & dashed dividers (Ref 2!)
  const rows: {
    icon: 'calendar' | 'clock' | 'guests' | 'screen';
    label: string;
    value: string;
  }[] = [
    { icon: 'calendar', label: 'ANNIV.', value: '1Y 02M' },
    { icon: 'clock', label: 'HOURS', value: '10,080' },
    { icon: 'guests', label: 'GUESTS', value: 'BAMEE & FOX' },
    { icon: 'screen', label: 'SCREEN', value: '01 · ROW A' },
  ];

  const rowStartX = stubX + 24;
  const rowEndX = stubX + stubW - 30;
  let ry = ty + 132;

  rows.forEach((row, idx) => {
    drawMinimalStubIcon(ctx, row.icon, rowStartX, ry - 12);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#6e5e53';
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillText(row.label, rowStartX + 24, ry + 1);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#1f1714';
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.fillText(row.value, rowEndX, ry + 1);

    if (idx < rows.length - 1) {
      ctx.strokeStyle = 'rgba(31, 23, 20, 0.2)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rowStartX, ry + 14);
      ctx.lineTo(rowEndX, ry + 14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ry += 38;
  });

  // Crisp Classic Ticket Barcode at bottom of cream stub!
  const barY = ty + 286;
  const barH = 42;
  const barPattern = [4, 2, 2, 3, 5, 2, 2, 4, 3, 2, 6, 2, 2, 3, 4, 2, 3, 5, 2, 2, 4, 2, 5, 2, 3, 2, 4];
  const totalBarW = barPattern.reduce((a, b) => a + b, 0);
  let bx = stubCenterX - 4 - Math.round(totalBarW / 2);

  ctx.fillStyle = '#1f1714';
  for (let i = 0; i < barPattern.length; i++) {
    if (i % 2 === 0) {
      ctx.fillRect(bx, barY, barPattern[i], barH);
    }
    bx += barPattern[i];
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5c4d44';
  ctx.font = '500 11px "IBM Plex Mono", monospace';
  ctx.fillText(COUPLE.ticketSerial, stubCenterX - 4, barY + barH + 16);

  ctx.restore();
  ctx.textAlign = 'left';
}

export function downloadKeepsakeTicket(): void {
  const canvas = document.createElement('canvas');
  renderKeepsakeTicketCanvas(canvas);
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = '10080-hours-my-bamee-ticket.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
