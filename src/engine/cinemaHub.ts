import { STATIONS, type StationId } from '../data/story';
import {
  BAMEE_SPRITES,
  FOX_SPRITES,
  PLUSHIE_KAYAM_3_HORNS,
  PLUSHIE_PUNGPUI_STARFISH,
  PROP_HEART_AMBER,
  PROP_PIZZA,
  PROP_POPCORN,
  PROP_SCONCE,
  PROP_STARFISH_MINI,
  PROP_TICKET,
  drawPixelGrid,
  drawPixelText,
  measurePixelText,
} from './pixelSprites';

export const HUB_WIDTH = 480;
export const HUB_HEIGHT = 220;
export const FLOOR_Y = 176;
export const MIN_PLAYER_X = 34;
export const MAX_PLAYER_X = 446;

export type StarfishId = 'tree' | 'booth' | 'mirror';

export interface HiddenStarfish {
  id: StarfishId;
  x: number;
  y: number;
  clue: string;
}

export const HIDDEN_STARFISH: readonly HiddenStarfish[] = [
  { id: 'tree', x: 19, y: 122, clue: 'เจอปลาดาวดวงที่ 1 แอบอยู่บนต้นคริสต์มาส' },
  { id: 'booth', x: 313, y: 72, clue: 'เจอปลาดาวดวงที่ 2 เกาะอยู่บนหลังคาตู้ Photobooth' },
  { id: 'mirror', x: 358, y: 149, clue: 'เจอปลาดาวดวงที่ 3 ซ่อนอยู่ตรงฐานกระจกแดง' },
] as const;

export const PLUSHIE_PET_LINES: readonly string[] = [
  'กะหย่ำ: แง่มๆ นับเขาครบ 3 อันแล้วใช่ป่าวอ้วน ลูบหัวอีกได้นะ',
  'พุงพุ้ย: ปลาดาวตาสีฟ้าบนหัวเค้ายังเกาะแน่นดีเลย ลูบพุงหน่อยสิ',
  'กะหย่ำ & พุงพุ้ย: อยู่ด้วยกันมา 10,080 ชม. แล้ว พาพวกหนูไปถ่ายตู้ Photobooth ด้วยนะ',
  'พุงพุ้ย: เค้าแอบทำปลาดาวหล่นไว้ 3 ดวงในโรงหนัง ลองช่วยอ้วนหาดูนะ',
] as const;

export function hitTestHiddenStarfish(
  nativeX: number,
  nativeY: number,
  collected: ReadonlySet<StarfishId>
): HiddenStarfish | null {
  for (const s of HIDDEN_STARFISH) {
    if (collected.has(s.id)) continue;
    const cx = s.x + 4.5;
    const cy = s.y + 2.5;
    if (Math.abs(nativeX - cx) <= 13 && Math.abs(nativeY - cy) <= 13) {
      return s;
    }
  }
  return null;
}

export interface DustPuff {
  x: number;
  y: number;
  life: number;
}

export interface HubState {
  playerX: number;
  playerFacing: 1 | -1;
  foxX: number;
  foxFacing: 1 | -1;
  targetX: number | null;
  pendingStation: StationId | null;
  walking: boolean;
  foxWalking: boolean;
  tick: number;
  easterEggText: string | null;
  easterEggTimer: number;
  petBounceTimer: number;
  stepCooldown: number;
  dust: DustPuff[];
}

export function createInitialHubState(): HubState {
  return {
    playerX: 74,
    playerFacing: 1,
    foxX: 44,
    foxFacing: 1,
    targetX: null,
    pendingStation: null,
    walking: false,
    foxWalking: false,
    tick: 0,
    easterEggText: null,
    easterEggTimer: 0,
    petBounceTimer: 0,
    stepCooldown: 0,
    dust: [],
  };
}

export function findNearestStation(playerX: number, maxDistance = 36): StationId | null {
  let nearest: StationId | null = null;
  let bestDist = maxDistance;
  for (const station of STATIONS) {
    const dist = Math.abs(playerX - station.hubX);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = station.id;
    }
  }
  return nearest;
}

export interface HubStepInput {
  moveDir: -1 | 0 | 1;
  dt: number; // seconds
  onStep?: () => void;
  onArriveStation?: (id: StationId) => void;
}

export function stepHubSimulation(state: HubState, input: HubStepInput): void {
  const dt = Math.min(0.05, Math.max(0.001, input.dt));
  state.tick += 1;

  if (state.easterEggTimer > 0) {
    state.easterEggTimer = Math.max(0, state.easterEggTimer - dt);
    if (state.easterEggTimer === 0) state.easterEggText = null;
  }
  if (state.petBounceTimer > 0) {
    state.petBounceTimer = Math.max(0, state.petBounceTimer - dt);
  }

  const speed = 118; // native px per second
  let vx = 0;

  if (input.moveDir !== 0) {
    // Manual key/d-pad overrides click target
    state.targetX = null;
    state.pendingStation = null;
    vx = input.moveDir * speed;
    state.playerFacing = input.moveDir;
  } else if (state.targetX !== null) {
    const dx = state.targetX - state.playerX;
    if (Math.abs(dx) <= 3) {
      state.playerX = state.targetX;
      state.targetX = null;
      const stationToOpen = state.pendingStation;
      state.pendingStation = null;
      if (stationToOpen && input.onArriveStation) {
        input.onArriveStation(stationToOpen);
      }
    } else {
      const dir: 1 | -1 = dx > 0 ? 1 : -1;
      vx = dir * speed;
      state.playerFacing = dir;
    }
  }

  state.walking = Math.abs(vx) > 0.1;
  if (state.walking) {
    state.playerX = Math.max(MIN_PLAYER_X, Math.min(MAX_PLAYER_X, state.playerX + vx * dt));
    state.stepCooldown -= dt;
    if (state.stepCooldown <= 0) {
      state.stepCooldown = 0.28;
      state.dust.push({ x: state.playerX - state.playerFacing * 6, y: FLOOR_Y + 6, life: 0.35 });
      input.onStep?.();
    }
  } else {
    state.stepCooldown = 0.05;
  }

  for (let i = state.dust.length - 1; i >= 0; i--) {
    state.dust[i].life -= dt;
    state.dust[i].y -= 6 * dt;
    if (state.dust[i].life <= 0) state.dust.splice(i, 1);
  }

  // Companion Fox smoothly trails behind Bamee by ~28px
  const desiredFoxX = Math.max(
    MIN_PLAYER_X - 10,
    Math.min(MAX_PLAYER_X + 8, state.playerX - state.playerFacing * 28)
  );
  const foxDx = desiredFoxX - state.foxX;
  if (Math.abs(foxDx) > 2.5) {
    const foxSpeed = Math.min(112, Math.abs(foxDx) * 4.2 + 24);
    const foxDir: 1 | -1 = foxDx > 0 ? 1 : -1;
    state.foxX += foxDir * Math.min(Math.abs(foxDx), foxSpeed * dt);
    state.foxFacing = foxDir;
    state.foxWalking = true;
  } else {
    state.foxWalking = false;
    // When idle, Fox turns to look warmly toward Bamee!
    state.foxFacing = state.playerX >= state.foxX ? 1 : -1;
  }
}

export function renderCinemaHub(
  ctx: CanvasRenderingContext2D,
  state: HubState,
  completedStations: ReadonlySet<StationId>,
  collectedStarfish: ReadonlySet<StarfishId> = new Set()
): void {
  ctx.imageSmoothingEnabled = false;
  const tick = state.tick;
  const flicker = Math.floor(tick / 18) % 2 === 0;
  const nearest = findNearestStation(state.playerX);
  const allThreePreDone =
    completedStations.has('ticket') &&
    completedStations.has('arcade') &&
    completedStations.has('photobooth');
  const allFourDone = completedStations.size >= 4;

  // 1. Deep Warm Cinema Backdrop Wall
  ctx.fillStyle = '#1b1614';
  ctx.fillRect(0, 0, HUB_WIDTH, HUB_HEIGHT);

  // Subtle wainscoting vertical wall panels
  for (let x = 0; x < HUB_WIDTH; x += 24) {
    ctx.fillStyle = x % 48 === 0 ? '#221b18' : '#1f1916';
    ctx.fillRect(x, 22, 24, 134);
    ctx.fillStyle = '#161210';
    ctx.fillRect(x, 22, 1, 134);
  }

  // Upper cinema cornice & velvet valance trim
  ctx.fillStyle = '#12100e';
  ctx.fillRect(0, 0, HUB_WIDTH, 20);
  ctx.fillStyle = '#6e2c1f';
  ctx.fillRect(0, 18, HUB_WIDTH, 6);
  ctx.fillStyle = '#8c3926';
  for (let x = 0; x < HUB_WIDTH; x += 12) {
    ctx.fillRect(x + 2, 20, 8, 4);
  }
  // Brass trim strip
  ctx.fillStyle = '#b57b3c';
  ctx.fillRect(0, 17, HUB_WIDTH, 1);

  // Top center cinema header plaque: "DIARY CINEMA · 10,080 HRS"
  const marqueeW = 138;
  const marqueeX = Math.floor((HUB_WIDTH - marqueeW) / 2);
  ctx.fillStyle = '#12100e';
  ctx.fillRect(marqueeX, 3, marqueeW, 13);
  ctx.fillStyle = '#754c24';
  ctx.fillRect(marqueeX + 1, 4, marqueeW - 2, 11);
  ctx.fillStyle = '#1c1815';
  ctx.fillRect(marqueeX + 2, 5, marqueeW - 4, 9);
  const titleText = 'DIARY CINEMA 10,080';
  const tw = measurePixelText(titleText, 1);
  drawPixelText(ctx, titleText, marqueeX + Math.floor((marqueeW - tw) / 2), 7, '#f5d88a', 1);

  // Warm sconce lights along wall + gentle drifting pixel dust motes
  const sconceXs = [26, 134, 240, 346, 452];
  for (let i = 0; i < sconceXs.length; i++) {
    const sx = sconceXs[i];
    ctx.fillStyle = flicker ? 'rgba(245, 216, 138, 0.08)' : 'rgba(245, 216, 138, 0.06)';
    ctx.fillRect(sx - 12, 34, 32, 34);
    ctx.fillStyle = flicker ? 'rgba(245, 216, 138, 0.06)' : 'rgba(245, 216, 138, 0.04)';
    ctx.fillRect(sx - 18, 68, 44, 58);
    drawPixelGrid(ctx, PROP_SCONCE, sx, 46, { scale: 1 });
    // Tiny drifting warm dust mote catching sconce light
    const moteX = Math.round(sx + 3 + Math.sin(tick * 0.025 + i * 2.1) * 9);
    const moteY = Math.round(76 + ((tick * 0.2 + i * 13) % 34));
    ctx.fillStyle = 'rgba(247, 229, 183, 0.45)';
    ctx.fillRect(moteX, moteY, 1, 1);
  }

  // Snowy Christmas Tree on far left (exact callback to Diary Photobooth photos!)
  const drawTree = (cx: number, baseY: number) => {
    const tiers = [
      { y: baseY - 52, w: 6, h: 7 },
      { y: baseY - 46, w: 12, h: 8 },
      { y: baseY - 39, w: 18, h: 9 },
      { y: baseY - 31, w: 24, h: 10 },
      { y: baseY - 22, w: 28, h: 12 },
      { y: baseY - 12, w: 32, h: 12 },
    ];
    ctx.fillStyle = '#4a2b18';
    ctx.fillRect(cx - 3, baseY - 2, 6, 6);
    for (const t of tiers) {
      const tx = Math.floor(cx - t.w / 2);
      ctx.fillStyle = '#1e332a';
      ctx.fillRect(tx, t.y, t.w, t.h);
      ctx.fillStyle = '#335445';
      ctx.fillRect(tx + 2, t.y, Math.max(2, t.w - 4), t.h - 2);
      // Snow tips
      ctx.fillStyle = '#dce5e1';
      ctx.fillRect(tx + 1, t.y, 2, 1);
      ctx.fillRect(tx + t.w - 3, t.y + 1, 2, 1);
    }
    // Star topper & gentle ornaments
    ctx.fillStyle = '#f5d88a';
    ctx.fillRect(cx - 1, baseY - 56, 3, 3);
    ctx.fillStyle = flicker ? '#e07a3d' : '#f5d88a';
    ctx.fillRect(cx - 4, baseY - 34, 2, 2);
    ctx.fillRect(cx + 5, baseY - 24, 2, 2);
    ctx.fillStyle = '#ece8e0';
    ctx.fillRect(cx - 7, baseY - 16, 2, 2);
    ctx.fillRect(cx + 2, baseY - 40, 2, 2);
  };
  drawTree(26, 156);

  // ============================================================================
  // STATION 1 (x=82): BOX OFFICE TICKET BOOTH
  // ============================================================================
  const drawBoxOffice = (cx: number, cleared: boolean, active: boolean) => {
    const bx = cx - 26;
    const by = 82;
    ctx.fillStyle = '#14110f';
    ctx.fillRect(bx, by, 52, 74);
    ctx.fillStyle = '#4f2c1f';
    ctx.fillRect(bx + 2, by + 2, 48, 70);
    // Warm amber glass window
    ctx.fillStyle = active ? '#664126' : '#4a2f1c';
    ctx.fillRect(bx + 6, by + 16, 40, 26);
    ctx.fillStyle = '#f5d88a';
    ctx.fillRect(bx + 8, by + 18, 36, 2);
    // Little ticket icon inside window
    drawPixelGrid(ctx, PROP_TICKET, cx - 7, by + 25, { scale: 1 });
    // Brass counter ledge
    ctx.fillStyle = '#c48a46';
    ctx.fillRect(bx + 2, by + 42, 48, 3);
    // Lower wooden panel
    ctx.fillStyle = '#381e15';
    ctx.fillRect(bx + 6, by + 48, 40, 20);
    // Sign plaque
    ctx.fillStyle = '#161412';
    ctx.fillRect(bx + 4, by + 4, 44, 9);
    const lbl = 'BOX OFFICE';
    drawPixelText(ctx, lbl, cx - Math.floor(measurePixelText(lbl, 1) / 2), by + 6, active ? '#f5d88a' : '#d6cfc2', 1);
    // Cleared amber/green indicator lamp
    ctx.fillStyle = cleared ? '#4cc38a' : active ? '#e07a3d' : '#524a42';
    ctx.fillRect(cx - 2, by - 5, 4, 4);
  };
  drawBoxOffice(82, completedStations.has('ticket'), nearest === 'ticket');

  // ============================================================================
  // STATION 2 (x=186): POPCORN & PIZZA SNACK BAR (+ กะหย่ำ & พุงพุ้ย Easter Eggs!)
  // ============================================================================
  const drawSnackBar = (cx: number, cleared: boolean, active: boolean) => {
    const bx = cx - 34;
    const by = 88;
    // Striped cinema awning
    for (let i = 0; i < 68; i += 8) {
      ctx.fillStyle = (i / 8) % 2 === 0 ? '#943527' : '#d6cec2';
      ctx.fillRect(bx + i, by, 8, 10);
      ctx.fillStyle = (i / 8) % 2 === 0 ? '#702419' : '#b5ada1';
      ctx.fillRect(bx + i, by + 10, 8, 2);
    }
    // Back shelf dark recess with tall display for real Kayam (16x16) & Pungpui (16x18)!
    ctx.fillStyle = '#181412';
    ctx.fillRect(bx + 3, by + 12, 62, 34);
    // Wooden display counter shelf inside snack bar
    ctx.fillStyle = '#6b4228';
    ctx.fillRect(bx + 5, by + 38, 58, 2);
    // Real กะหย่ำ (olive triceratops, 16x16) + พุงพุ้ย (grey seal + starfish, 16x18) + Popcorn & Pizza!
    // Joyful hop animation + floating pixel hearts whenever the user pets them!
    const petting = state.petBounceTimer > 0;
    const kayamHop = petting ? (Math.floor(tick / 4) % 2 === 0 ? -3 : -1) : 0;
    const pungHop = petting ? (Math.floor((tick + 2) / 4) % 2 === 0 ? -3 : -1) : 0;
    drawPixelGrid(ctx, PLUSHIE_KAYAM_3_HORNS, bx + 6, by + 23 + kayamHop, { scale: 1 });
    drawPixelGrid(ctx, PLUSHIE_PUNGPUI_STARFISH, bx + 23, by + 20 + pungHop, { scale: 1 });
    if (petting) {
      drawPixelGrid(ctx, PROP_HEART_AMBER, bx + 18, by + 12 + kayamHop, { scale: 1 });
    }
    drawPixelGrid(ctx, PROP_POPCORN, bx + 41, by + 26, { scale: 1 });
    drawPixelGrid(ctx, PROP_PIZZA, bx + 53, by + 27, { scale: 1 });

    // Counter body
    ctx.fillStyle = '#4a291c';
    ctx.fillRect(bx + 2, by + 44, 64, 24);
    ctx.fillStyle = '#c48a46';
    ctx.fillRect(bx, by + 42, 68, 3);
    // Sign
    ctx.fillStyle = '#161412';
    ctx.fillRect(cx - 22, by - 10, 44, 9);
    const lbl = 'SNACK BAR';
    drawPixelText(ctx, lbl, cx - Math.floor(measurePixelText(lbl, 1) / 2), by - 8, active ? '#f5d88a' : '#d6cfc2', 1);
    ctx.fillStyle = cleared ? '#4cc38a' : active ? '#e07a3d' : '#524a42';
    ctx.fillRect(cx - 2, by - 15, 4, 4);
  };
  drawSnackBar(186, completedStations.has('arcade'), nearest === 'arcade');

  // ============================================================================
  // STATION 3 (x=292): DIARY PHOTOBOOTH CURTAIN BOOTH
  // ============================================================================
  const drawPhotobooth = (cx: number, cleared: boolean, active: boolean) => {
    const bx = cx - 28;
    const by = 78;
    // Outer frame (dark film booth)
    ctx.fillStyle = '#12100e';
    ctx.fillRect(bx, by, 56, 78);
    ctx.fillStyle = '#2d2623';
    ctx.fillRect(bx + 2, by + 2, 52, 74);

    // 35mm sprocket holes on left/right frame columns
    ctx.fillStyle = '#efe9de';
    for (let sy = by + 16; sy < by + 72; sy += 8) {
      ctx.fillRect(bx + 4, sy, 3, 4);
      ctx.fillRect(bx + 49, sy, 3, 4);
    }

    // Draped warm rust velvet curtain entrance
    for (let x = bx + 10; x < bx + 46; x += 6) {
      ctx.fillStyle = (x - bx) % 12 === 0 ? '#6e2c1f' : '#8c3926';
      ctx.fillRect(x, by + 18, 6, 56);
    }
    // Peeking warm glow from inside booth
    ctx.fillStyle = flicker ? '#e07a3d' : '#b85b28';
    ctx.fillRect(bx + 22, by + 24, 12, 48);
    ctx.fillStyle = '#241814';
    ctx.fillRect(bx + 24, by + 26, 8, 46);

    // Top marquee "PHOTOBOOTH"
    ctx.fillStyle = '#161412';
    ctx.fillRect(bx + 4, by + 4, 48, 10);
    const lbl = 'PHOTOBOOTH';
    drawPixelText(ctx, lbl, cx - Math.floor(measurePixelText(lbl, 1) / 2), by + 7, active ? '#f5d88a' : '#d6cfc2', 1);
    ctx.fillStyle = cleared ? '#4cc38a' : active ? '#e07a3d' : '#524a42';
    ctx.fillRect(cx - 2, by - 5, 4, 4);
  };
  drawPhotobooth(292, completedStations.has('photobooth'), nearest === 'photobooth');

  // ============================================================================
  // STATION 4 (x=398): CURVED RED MIRROR + SCREEN 01 VIP DOOR
  // ============================================================================
  const drawScreeningDoor = (cx: number, cleared: boolean, active: boolean) => {
    // Curved red mirror beside door ("I look really good today" callback!)
    const mx = cx - 44;
    const my = 104;
    ctx.fillStyle = '#14110f';
    ctx.fillRect(mx - 1, my - 1, 18, 52);
    ctx.fillStyle = '#a83428';
    ctx.fillRect(mx, my, 16, 50);
    ctx.fillStyle = '#3b424c';
    ctx.fillRect(mx + 2, my + 3, 12, 42);
    // Diagonal mirror reflection shimmer
    ctx.fillStyle = '#6f7b8a';
    ctx.fillRect(mx + 4, my + 8, 3, 10);
    ctx.fillRect(mx + 7, my + 20, 2, 8);

    // VIP Screening Door
    const dx = cx - 22;
    const dy = 74;
    ctx.fillStyle = '#12100e';
    ctx.fillRect(dx, dy, 48, 82);
    ctx.fillStyle = allFourDone || allThreePreDone ? '#784824' : '#332b26';
    ctx.fillRect(dx + 2, dy + 2, 44, 78);
    // Double velvet theater doors
    ctx.fillStyle = '#5c2419';
    ctx.fillRect(dx + 6, dy + 18, 17, 62);
    ctx.fillRect(dx + 25, dy + 18, 17, 62);
    ctx.fillStyle = '#732e20';
    ctx.fillRect(dx + 8, dy + 22, 13, 24);
    ctx.fillRect(dx + 27, dy + 22, 13, 24);
    // Brass push handles
    ctx.fillStyle = '#f5d88a';
    ctx.fillRect(dx + 20, dy + 48, 2, 8);
    ctx.fillRect(dx + 26, dy + 48, 2, 8);

    // Top marquee "SCREEN 01" + chasing warm bulbs when ready!
    ctx.fillStyle = '#161412';
    ctx.fillRect(dx + 4, dy + 4, 40, 10);
    const lbl = 'SCREEN 01';
    drawPixelText(
      ctx,
      lbl,
      dx + 24 - Math.floor(measurePixelText(lbl, 1) / 2),
      dy + 7,
      allFourDone || active ? '#f5d88a' : '#d6cfc2',
      1
    );

    // Marquee bulbs
    for (let i = 0; i < 6; i++) {
      const lit = allFourDone || (allThreePreDone && (Math.floor(tick / 10) + i) % 2 === 0);
      ctx.fillStyle = lit ? '#f5d88a' : '#4a433d';
      ctx.fillRect(dx + 5 + i * 7, dy - 3, 2, 2);
    }
    ctx.fillStyle = cleared ? '#4cc38a' : active ? '#e07a3d' : '#524a42';
    ctx.fillRect(cx - 2, dy - 8, 4, 4);
  };
  drawScreeningDoor(398, completedStations.has('screening'), nearest === 'screening');

  // ============================================================================
  // CINEMA FLOOR & RED-TERRACOTTA CARPET RUNNER
  // ============================================================================
  ctx.fillStyle = '#29221e';
  ctx.fillRect(0, 156, HUB_WIDTH, 64);
  ctx.fillStyle = '#161210';
  ctx.fillRect(0, 156, HUB_WIDTH, 2);

  // Warm rust carpet runner across the walking lane
  ctx.fillStyle = '#5e271c';
  ctx.fillRect(10, 166, HUB_WIDTH - 20, 32);
  ctx.fillStyle = '#b57b3c';
  ctx.fillRect(10, 167, HUB_WIDTH - 20, 1);
  ctx.fillRect(10, 196, HUB_WIDTH - 20, 1);

  // Subtle geometric diamond pattern on carpet
  ctx.fillStyle = '#733224';
  for (let cx = 24; cx < HUB_WIDTH - 24; cx += 24) {
    ctx.fillRect(cx, 179, 6, 6);
    ctx.fillStyle = '#5e271c';
    ctx.fillRect(cx + 2, 181, 2, 2);
    ctx.fillStyle = '#733224';
  }

  // Click target marker on floor
  if (state.targetX !== null) {
    const pulse = Math.floor(tick / 8) % 2;
    ctx.fillStyle = '#e07a3d';
    ctx.fillRect(Math.round(state.targetX) - 4 - pulse, FLOOR_Y + 6, 8 + pulse * 2, 2);
  }

  // ============================================================================
  // CHARACTERS: FOX (เค้า) + BAMEE (อ้วน) — Scaled 2x Crisp Pixel Art!
  // ============================================================================
  const WALK_FRAMES = ['walk0', 'walk1', 'walk2', 'walk3'] as const;

  const drawCharacter = (
    sprites: typeof BAMEE_SPRITES,
    cx: number,
    facing: 1 | -1,
    walking: boolean,
    blinkOffset: number
  ) => {
    // Contact shadow on cinema carpet (slightly tighter on bounce frames)
    const walkCycleIdx = Math.floor(tick / 7) % 4;
    const isBounceUp = walking && (walkCycleIdx === 1 || walkCycleIdx === 3);
    ctx.fillStyle = 'rgba(12, 10, 9, 0.55)';
    ctx.fillRect(Math.round(cx) - (isBounceUp ? 9 : 11), FLOOR_Y + 5, isBounceUp ? 18 : 22, 4);

    let frame: keyof typeof BAMEE_SPRITES;
    if (walking) {
      frame = WALK_FRAMES[walkCycleIdx];
    } else if ((tick + blinkOffset) % 90 > 84) {
      frame = 'blink';
    } else {
      frame = Math.floor((tick + blinkOffset) / 28) % 2 === 0 ? 'idle0' : 'idle1';
    }

    const drawX = Math.round(cx) - 16; // 16 * 2 / 2
    const drawY = FLOOR_Y - 36; // 22 * 2 = 44 tall -> feet at FLOOR_Y + 8
    drawPixelGrid(ctx, sprites[frame], drawX, drawY, {
      scale: 2,
      flipX: facing === -1,
    });
  };

  // Subtle footstep pixel dust puffs
  for (const d of state.dust) {
    ctx.fillStyle = d.life > 0.18 ? '#d6cfc2' : '#8a847a';
    ctx.fillRect(Math.round(d.x), Math.round(d.y), 2, 2);
  }

  // Hidden Golden Starfish collectibles tucked around the Cinema Lobby!
  for (let i = 0; i < HIDDEN_STARFISH.length; i++) {
    const sf = HIDDEN_STARFISH[i];
    if (collectedStarfish.has(sf.id)) continue;
    const bob = Math.floor((tick + i * 11) / 22) % 2;
    drawPixelGrid(ctx, PROP_STARFISH_MINI, sf.x, sf.y - bob, { scale: 1 });
    // Gentle subtle glint pixel so attentive eyes spot them
    if ((tick + i * 19) % 44 < 6) {
      ctx.fillStyle = '#f7e5b7';
      ctx.fillRect(sf.x + 4, sf.y - 2 - bob, 1, 1);
    }
  }

  // Draw Fox slightly behind Bamee for depth
  drawCharacter(FOX_SPRITES, state.foxX, state.foxFacing, state.foxWalking, 28);
  drawCharacter(BAMEE_SPRITES, state.playerX, state.playerFacing, state.walking, 0);

  // ============================================================================
  // INTERACTIVE STATION PROMPT TAG ABOVE NEAREST STATION
  // ============================================================================
  if (nearest) {
    const st = STATIONS.find((s) => s.id === nearest);
    if (st) {
      const prompt = 'ENTER';
      const pw = measurePixelText(prompt, 1) + 10;
      const bobY = Math.floor(tick / 16) % 2;
      const px = Math.round(st.hubX - pw / 2);
      const py = 54 + bobY;
      ctx.fillStyle = '#161513';
      ctx.fillRect(px - 1, py - 1, pw + 2, 13);
      ctx.fillStyle = '#e07a3d';
      ctx.fillRect(px, py, pw, 11);
      drawPixelText(ctx, prompt, px + 5, py + 3, '#161513', 1);
      // Small downward pointer triangle
      ctx.fillStyle = '#e07a3d';
      ctx.fillRect(Math.round(st.hubX) - 2, py + 11, 4, 2);
      ctx.fillRect(Math.round(st.hubX) - 1, py + 13, 2, 1);
    }
  }
}
