import { PIXEL_PALETTE, type PaletteKey } from './pixelPalette';

export type PixelGrid = readonly string[];

export interface SpriteRenderOptions {
  scale?: number;
  flipX?: boolean;
}

/**
 * Draw a string-encoded pixel sprite matrix onto a Canvas2D context with crisp nearest-neighbor pixels.
 * '.' or ' ' represents transparent pixels.
 */
export function drawPixelGrid(
  ctx: CanvasRenderingContext2D,
  grid: PixelGrid,
  x: number,
  y: number,
  options: SpriteRenderOptions = {}
): void {
  const scale = options.scale ?? 1;
  const flipX = options.flipX ?? false;
  const height = grid.length;
  if (height === 0) return;
  const width = grid[0].length;
  const baseX = Math.round(x);
  const baseY = Math.round(y);

  for (let row = 0; row < height; row++) {
    const line = grid[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === '.' || ch === ' ') continue;
      const color = PIXEL_PALETTE[ch as PaletteKey];
      if (!color) continue;
      ctx.fillStyle = color;
      const drawCol = flipX ? width - 1 - col : col;
      ctx.fillRect(baseX + drawCol * scale, baseY + row * scale, scale, scale);
    }
  }
}

// ============================================================================
// CHARACTER 1: BAMEE (อ้วน) — 16x22 Chibi Pixel Art
// Signature silhouette: Black beret + pom-pom + cascading sky-blue ribbon,
// dark bob hair, warm smiling face, crisp white Thai uni blouse, dark skirt.
// ============================================================================

const BAMEE_HEAD_OPEN: PixelGrid = [
  '......kppk......',
  '....kkbBBbkk....',
  '...kbbBBBBbbk...',
  '..krkbbbbbbkrk..',
  '..krkhhhhhhkrk..',
  '.kRrhHhhhhHhrRk.',
  '.kRrhsssssshrRk.',
  '.krkhsksskshtrk.', // Wait: fix hair symmetry below cleanly
];

export type CharacterAnimState =
  | 'idle0'
  | 'idle1'
  | 'blink'
  | 'walk0'
  | 'walk1'
  | 'walk2'
  | 'walk3'
  | 'happy';

// Clean, verified 16-column rows for every single sprite!
// Idle frames are front/gentle-breath; walk0..walk3 are true 3/4 side-profile stride frames facing RIGHT (flipX for LEFT).
export const BAMEE_SPRITES: Record<CharacterAnimState, PixelGrid> = {
  idle0: [
    '......kppk......',
    '....kkbBBbkk....',
    '...kbbBBBBbbk...',
    '..krrbbbbbbRRk..',
    '..krkhhhhhhkRk..',
    '.kRrhHhhhhHhrRk.',
    '.krkhsssssshkrk.',
    '.krkhsksskshkrk.',
    '.kRrhcsSSschkRk.',
    '..k.khsssshh.k..',
    '....khhkkhhk....',
    '....kwwWWwwk....',
    '...kwwwwwwwwk...',
    '...kswwWWwwsk...',
    '...kswwwwwwsk...',
    '....kwwwwwwk....',
    '....kddddddk....',
    '...kddDddDddk...',
    '...kddddddddk...',
    '....ksskkssk....',
    '....kddkkddk....',
    '....kkkkkkkk....',
  ],
  idle1: [
    '......kppk......',
    '....kkbBBbkk....',
    '...kbbBBBBbbk...',
    '..krrbbbbbbRRk..',
    '..krkhhhhhhkRk..',
    '.kRrhHhhhhHhrRk.',
    '.krkhsssssshkrk.',
    '.krkhsksskshkrk.',
    '.kRrhcsSSschkRk.',
    '.kR.khsssshh.Rk.',
    '..k.khhkkhhk.k..',
    '....kwwWWwwk....',
    '...kwwwwwwwwk...',
    '...kswwWWwwsk...',
    '...kswwwwwwsk...',
    '....kwwwwwwk....',
    '....kddddddk....',
    '...kddDddDddk...',
    '...kddddddddk...',
    '....ksskkssk....',
    '....kddkkddk....',
    '....kkkkkkkk....',
  ],
  blink: [
    '......kppk......',
    '....kkbBBbkk....',
    '...kbbBBBBbbk...',
    '..krrbbbbbbRRk..',
    '..krkhhhhhhkRk..',
    '.kRrhHhhhhHhrRk.',
    '.krkhsssssshkrk.',
    '.krkhkksskkhkrk.',
    '.kRrhcsssschkrk.',
    '..k.khsssshh.k..',
    '....khhkkhhk....',
    '....kwwWWwwk....',
    '...kwwwwwwwwk...',
    '...kswwWWwwsk...',
    '...kswwwwwwsk...',
    '....kwwwwwwk....',
    '....kddddddk....',
    '...kddDddDddk...',
    '...kddddddddk...',
    '....ksskkssk....',
    '....kddkkddk....',
    '....kkkkkkkk....',
  ],
  // 3/4 side-profile walk facing RIGHT: contact A (front foot forward, back foot trailing, ribbon fluttering back)
  walk0: [
    '................',
    '.....kppk.......',
    '...kkbBBbkk.....',
    '..kbbBBBBbbk....',
    '.krrbbbbbbRRk...',
    'kRrkhhhhhhhk....',
    'kRkhHhhhhHhhk...',
    '.kkhhssssssshk..',
    '..khhssskssksk..',
    '...khhssscSSsk..',
    '....khhhssssk...',
    '....khhkkhhk....',
    '....kwwwwWWk....',
    '...ksswwwwwwsk..',
    '...kk.kwwwwk.k..',
    '.....kddddddk...',
    '....kddDddDddk..',
    '....kddddddddk..',
    '...kssk...kssk..',
    '..kddk.....kddk.',
    '..kkkk.....kkkk.',
    '................',
  ],
  // 3/4 side-profile walk facing RIGHT: passing A (gentle 1px bounce up, legs together mid-stride)
  walk1: [
    '.....kppk.......',
    '...kkbBBbkk.....',
    '..kbbBBBBbbk....',
    '.krrbbbbbbRRk...',
    '.kRkhhhhhhhk....',
    'kRkhHhhhhHhhk...',
    '.kkhhssssssshk..',
    '..khhssskssksk..',
    '...khhssscSSsk..',
    '....khhhssssk...',
    '....khhkkhhk....',
    '....kwwwwWWk....',
    '....kwwsswwwk...',
    '....kwwsswwwk...',
    '.....kwwwwwwk...',
    '.....kddddddk...',
    '....kddDddDddk..',
    '.....kddddddk...',
    '.....ksskkssk...',
    '.....kddkkddk...',
    '.....kkkkkkkk...',
    '................',
  ],
  // 3/4 side-profile walk facing RIGHT: contact B (opposite stride + arms swapped)
  walk2: [
    '................',
    '.....kppk.......',
    '...kkbBBbkk.....',
    '..kbbBBBBbbk....',
    '.krrbbbbbbRRk...',
    'kRrkhhhhhhhk....',
    'kRkhHhhhhHhhk...',
    '.kkhhssssssshk..',
    '..khhssskssksk..',
    '...khhssscSSsk..',
    '....khhhssssk...',
    '....khhkkhhk....',
    '....kwwwwWWk....',
    '....kwwwwwwssk..',
    '...kswwwwwwk.k..',
    '.....kddddddk...',
    '....kddDddDddk..',
    '....kddddddddk..',
    '....kssk..kssk..',
    '...kddk....kddk.',
    '...kkkk....kkkk.',
    '................',
  ],
  // 3/4 side-profile walk facing RIGHT: passing B (gentle 1px bounce up)
  walk3: [
    '.....kppk.......',
    '...kkbBBbkk.....',
    '..kbbBBBBbbk....',
    '.krrbbbbbbRRk...',
    '.kRkhhhhhhhk....',
    'kRkhHhhhhHhhk...',
    '.kkhhssssssshk..',
    '..khhssskssksk..',
    '...khhssscSSsk..',
    '....khhhssssk...',
    '....khhkkhhk....',
    '....kwwwwWWk....',
    '....kwwwsswwk...',
    '....kwwwsswwk...',
    '.....kwwwwwwk...',
    '.....kddddddk...',
    '....kddDddDddk..',
    '.....kddddddk...',
    '......ksskksk...',
    '......kddkkdk...',
    '......kkkkkkk...',
    '................',
  ],
  happy: [
    '......kppk......',
    '....kkbBBbkk....',
    '...kbbBBBBbbk...',
    '..krrbbbbbbRRk..',
    '..krkhhhhhhkRk..',
    '.kRrhHhhhhHhrRk.',
    '.krkhsssssshkrk.',
    '.krkhkksskkhkrk.',
    '.kRrhcsccschkRk.',
    '.ks.khsssshh.sk.',
    '..ks.khhkkhhsk..',
    '...k.kwwWWwwk...',
    '....kwwwwwwwwk..',
    '....kwwWWwwwwk..',
    '....kwwwwwwk....',
    '....kddddddk....',
    '...kddDddDddk...',
    '...kddddddddk...',
    '...kssk..kssk...',
    '...kddk..kddk...',
    '...kkkk..kkkk...',
    '................',
  ],
};

// Suppress unused intermediate constant if needed
void BAMEE_HEAD_OPEN;

// ============================================================================
// CHARACTER 2: FOX / BOYFRIEND (เค้า) — 16x22 Chibi Pixel Art
// Signature silhouette: Orange Nick Wilde fox plush hat with pointed ears,
// sleepy fox face on forehead, floppy sage-green paw earflaps hanging down,
// dark fluffy bangs, white graphic tee (with tiny dark chest print), dark pants.
// ============================================================================

export const FOX_SPRITES: Record<CharacterAnimState, PixelGrid> = {
  idle0: [
    '..kk........kk..',
    '.kfmkk....kkfmk.',
    '.kfmfkffffkfmfk.',
    '.kffFffffffFffk.',
    '.kffmkffffkmffk.',
    '.kffkhhhhhhkffk.',
    '.kgkhHhhhhHhkGk.',
    '.kgkhsssssshkGk.',
    '.kgkhsksskshkGk.',
    '.kGkhcsSSschkGk.',
    '.kgk.kssssk.kgk.',
    '.kfk.kwwwwk.kfk.',
    '..k.kwwkkwwk.k..',
    '...kswwfkwwsk...',
    '...kswwwwwwsk...',
    '....kwwWWwwk....',
    '....kddddddk....',
    '....kddkkddk....',
    '....kddkkddk....',
    '....kddkkddk....',
    '....kDDkkDDk....',
    '....kkkkkkkk....',
  ],
  idle1: [
    '...kk......kk...',
    '..kfmkk..kkfmk..',
    '.kfmfkffffkfmfk.',
    '.kffFffffffFffk.',
    '.kffmkffffkmffk.',
    '.kffkhhhhhhkffk.',
    '.kgkhHhhhhHhkGk.',
    '.kgkhsssssshkGk.',
    '.kgkhsksskshkGk.',
    '.kGkhcsSSschkGk.',
    '.kgk.kssssk.kgk.',
    '.kfk.kwwwwk.kfk.',
    '..k.kwwkkwwk.k..',
    '...kswwfkwwsk...',
    '...kswwwwwwsk...',
    '....kwwWWwwk....',
    '....kddddddk....',
    '....kddkkddk....',
    '....kddkkddk....',
    '....kddkkddk....',
    '....kDDkkDDk....',
    '....kkkkkkkk....',
  ],
  blink: [
    '..kk........kk..',
    '.kfmkk....kkfmk.',
    '.kfmfkffffkfmfk.',
    '.kffFffffffFffk.',
    '.kffmkffffkmffk.',
    '.kffkhhhhhhkffk.',
    '.kgkhHhhhhHhkGk.',
    '.kgkhsssssshkGk.',
    '.kgkhkksskkhkGk.',
    '.kGkhcsssschkGk.',
    '.kgk.kssssk.kgk.',
    '.kfk.kwwwwk.kfk.',
    '..k.kwwkkwwk.k..',
    '...kswwfkwwsk...',
    '...kswwwwwwsk...',
    '....kwwWWwwk....',
    '....kddddddk....',
    '....kddkkddk....',
    '....kddkkddk....',
    '....kddkkddk....',
    '....kDDkkDDk....',
    '....kkkkkkkk....',
  ],
  // 3/4 side-profile walk facing RIGHT: contact A (ears perked, green paws swaying, stride open)
  walk0: [
    '................',
    '..kk......kk....',
    '.kfmkk..kkfmk...',
    '.kfmfkfffffmfk..',
    '.kffFfffffffFfk.',
    '.kffmkffffmfffk.',
    '.kffkhhhhhhhkfk.',
    '.kgkhHhhhhHhhk..',
    'kGkhssssssshgk..',
    'kgkhssskssksgk..',
    'kfk.kssscSSsfk..',
    '.k..kwwwwwwk.k..',
    '...ksswwkkwwsk..',
    '...kk.kwwfkwwk..',
    '.....kwwwwwwk...',
    '.....kddddddk...',
    '....kddk..kddk..',
    '...kddk....kddk.',
    '...kddk....kddk.',
    '..kDDk......kDDk',
    '..kkkk......kkkk',
    '................',
  ],
  // 3/4 side-profile walk facing RIGHT: passing A (gentle 1px bounce up, legs together)
  walk1: [
    '..kk......kk....',
    '.kfmkk..kkfmk...',
    '.kfmfkfffffmfk..',
    '.kffFfffffffFfk.',
    '.kffmkffffmfffk.',
    '.kffkhhhhhhhkfk.',
    '.kgkhHhhhhHhhk..',
    '.kGkhssssssshgk.',
    '.kgkhssskssksgk.',
    '.kfk.kssscSSsfk.',
    '..k..kwwwwwwk.k.',
    '.....kwwsswwk...',
    '.....kwwssfwk...',
    '.....kwwwwwwk...',
    '.....kddddddk...',
    '.....kddkkddk...',
    '.....kddkkddk...',
    '.....kddkkddk...',
    '.....kDDkkDDk...',
    '.....kkkkkkkk...',
    '................',
    '................',
  ],
  // 3/4 side-profile walk facing RIGHT: contact B (opposite stride)
  walk2: [
    '................',
    '..kk......kk....',
    '.kfmkk..kkfmk...',
    '.kfmfkfffffmfk..',
    '.kffFfffffffFfk.',
    '.kffmkffffmfffk.',
    '.kffkhhhhhhhkfk.',
    '.kgkhHhhhhHhhk..',
    'kGkhssssssshgk..',
    'kgkhssskssksgk..',
    'kfk.kssscSSsfk..',
    '.k..kwwwwwwk.k..',
    '....kwwwkkwwssk.',
    '...kswwwfkwwk.k.',
    '.....kwwwwwwk...',
    '.....kddddddk...',
    '....kddk..kddk..',
    '....kddk..kddk..',
    '...kddk....kddk.',
    '...kDDk....kDDk.',
    '...kkkk....kkkk.',
    '................',
  ],
  // 3/4 side-profile walk facing RIGHT: passing B (gentle 1px bounce up)
  walk3: [
    '..kk......kk....',
    '.kfmkk..kkfmk...',
    '.kfmfkfffffmfk..',
    '.kffFfffffffFfk.',
    '.kffmkffffmfffk.',
    '.kffkhhhhhhhkfk.',
    '.kgkhHhhhhHhhk..',
    '.kGkhssssssshgk.',
    '.kgkhssskssksgk.',
    '.kfk.kssscSSsfk.',
    '..k..kwwwwwwk.k.',
    '.....kwwwsswk...',
    '.....kwwfsswk...',
    '.....kwwwwwwk...',
    '.....kddddddk...',
    '.....kddkkddk...',
    '.....kddkkddk...',
    '.....kddkkddk...',
    '......kDDkDDk...',
    '......kkkkkkk...',
    '................',
    '................',
  ],
  happy: [
    '..kk........kk..',
    '.kfmkk....kkfmk.',
    '.kfmfkffffkfmfk.',
    '.kffFffffffFffk.',
    '.kffmkffffkmffk.',
    '.kffkhhhhhhkffk.',
    '.kgkhHhhhhHhkGk.',
    '.kgkhsssssshkGk.',
    '.kgkhkksskkhkGk.',
    '.kGkhcsccschkGk.',
    '.kgk.kssssk.kgk.',
    'kskfkkwwwwkkfksk',
    '.kk.kwwkkwwk.kk.',
    '....kwwfkwwk....',
    '....kwwwwwwk....',
    '....kwwWWwwk....',
    '....kddddddk....',
    '...kddk..kddk...',
    '...kddk..kddk...',
    '...kDDk..kDDk...',
    '...kkkk..kkkk...',
    '................',
  ],
};

// ============================================================================
// REAL-PHOTO MATCHED PLUSHIE SPRITES:
// 1. กะหย่ำ (16x16): Chubby olive-green triceratops plushie with curved frill,
//    3 crisp white horns (2 forehead + 1 nose), side black bead eyes,
//    soft cream-white belly, and stubby green feet with white pads.
// 2. พุงพุ้ย (16x18): Fluffy cool-grey seal plushie with tilted pastel-yellow
//    starfish (with 2 sky-blue eyes!) on top-left of head, fluffy cream muzzle
//    & black button nose, round cream tummy, stubby flippers & split seal tail.
// ============================================================================

export const PLUSHIE_KAYAM_3_HORNS: PixelGrid = [
  '....kkkkkkkk....',
  '..kkLLqqqqLLkk..',
  '.kLkppkllkppkLk.',
  'kLlkwwkqqkwwklLk',
  'kLkqllqllqllqkLk',
  'kLklllkppklllkLk',
  'kLkklqkwwkqlkkLk',
  'kLkklqllllqlkkLk',
  'kLklqllllllqlkLk',
  '.kLkllwwwwllkLk.',
  '..kkwwwwwwwwkk..',
  '..klwwwwwwwwlk..',
  '.klLkWWwwWWkLlk.',
  '.kwwk.kkkk.kwwk.',
  '..kk........kk..',
  '................',
];

export const PLUSHIE_PUNGPUI_STARFISH: PixelGrid = [
  '...kkk..........',
  '..kiiikkkkk.....',
  '.kiiririkoonnk..',
  '.kIiiiiIkoonnnk.',
  '..kkIkkonnnnnnk.',
  '..knonknnnknnnk.',
  '..knnnpwkwpnnnk.',
  '..kNnnwwwwwNNnk.',
  '...kNNnnnnnNNk..',
  '..knnnkwwwknnnk.',
  '.kNnkwwwwwwwknNk',
  '.kNnkwwwwwwwknNk',
  '..kkknWwwwWnkkk.',
  '...kNnnwwwNnNk..',
  '....kNnnnnnNk...',
  '..kNNnnkknnNNk..',
  '.kNnnNkk.kkNnnNk',
  '..kkkk....kkkk..',
];

// ============================================================================
// ARCADE & CINEMA PROPS (Crisp Pixel Matrices)
// ============================================================================

export const PROP_POPCORN: PixelGrid = [
  '...kppkppk..',
  '..kpyppypkk.',
  '.kppypppyppk',
  '.kkypppyppkk',
  '..ktwtwtwtk.',
  '..ktwtwtwtk.',
  '..ktwtwtwtk.',
  '..kTwtWtWtk.',
  '...ktwtwtk..',
  '...ktwtwtk..',
  '...kTwtWtk..',
  '....kkkkk...',
];

export const PROP_PIZZA: PixelGrid = [
  '..kkkkkkkk..',
  '.kuuvvvvuuk.',
  '.kuyyyyyyuk.',
  '..kytyyyyk..',
  '..kyyytyyk..',
  '...kyyyyk...',
  '...kytyyk...',
  '....kyyk....',
  '....kyyk....',
  '.....kk.....',
  '............',
  '............',
];

export const PROP_BURNT_REEL: PixelGrid = [
  '...kkkkkk...',
  '..kzzzzzzk..',
  '.kzkkzzkkzk.',
  '.kzkzzzzkzk.',
  '.kzzzkkzzzk.',
  '.kzzzkkzzzk.',
  '.kzkzzzzkzk.',
  '.kzkkzzkkzk.',
  '..kzzzzzzk..',
  '...kkkkkk...',
  '....k.k.....',
  '...k...k....',
];

export const PROP_STARFISH_MINI: PixelGrid = [
  '...kyk...',
  '.kkyyykk.',
  '..kyfyk..',
  '.kyk.kyk.',
  '.kk...kk.',
];

export const PROP_TICKET: PixelGrid = [
  '.kkkkkkkkkkkk.',
  'kuuuuuuuuuuuuk',
  '.kuyyyyyyyyuk.',
  'kuykkkyyykkkuk',
  '.kuyyyyyyyyuk.',
  'kuuuuuuuuuuuuk',
  '.kkkkkkkkkkkk.',
];

export const PROP_HEART_AMBER: PixelGrid = [
  '.kk.kk.',
  'kffkffk',
  'kfyfffk',
  '.kfffk.',
  '..kfk..',
  '...k...',
];

export const PROP_SCONCE: PixelGrid = [
  '..kkkk..',
  '.kuaaak.',
  '.kuaaak.',
  '.kuaauk.',
  '..kuuk..',
  '...kk...',
  '..kuuk..',
  '..kkkk..',
];

// ============================================================================
// HAND-CODED DIARY PHOTOBOOTH 4-CUT ANIMATED PIXEL VIGNETTE RENDERER
// Renders an authentic 96x64 native-pixel animated reenactment of all 4 real
// Diary Photobooth poses inside the warm cinema theater!
// ============================================================================

export function drawPhotoboothVignette(
  ctx: CanvasRenderingContext2D,
  poseIndex: 0 | 1 | 2 | 3,
  tick: number,
  x: number,
  y: number,
  scale = 2,
  flashAlpha = 0
): void {
  const w = 96;
  const h = 64;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);

  // 1. Warm rust theater wall + draped curtains (from real Diary Photobooth)
  ctx.fillStyle = '#331712';
  ctx.fillRect(0, 0, w, h);

  // Back center warm glow wall behind sconces
  ctx.fillStyle = '#5e271b';
  ctx.fillRect(24, 0, 48, 42);
  ctx.fillStyle = '#7c3422';
  ctx.fillRect(30, 4, 36, 30);

  // Side vertical theater curtains with pleats
  for (let cx = 0; cx < 24; cx += 4) {
    ctx.fillStyle = cx % 8 === 0 ? '#5a2518' : '#73311f';
    ctx.fillRect(cx, 0, 4, h);
  }
  for (let cx = 72; cx < w; cx += 4) {
    ctx.fillStyle = cx % 8 === 0 ? '#5a2518' : '#73311f';
    ctx.fillRect(cx, 0, 4, h);
  }

  // 2. Two warm brass sconces (gentle candle flicker)
  const flicker = Math.floor(tick / 12) % 2 === 0;
  const sconceGlow = flicker ? '#f7e5b7' : '#ebd094';
  const drawSconce = (sx: number) => {
    ctx.fillStyle = '#8f4725';
    ctx.fillRect(sx - 3, 2, 12, 14);
    ctx.fillStyle = '#b56734';
    ctx.fillRect(sx - 1, 3, 8, 11);
    ctx.fillStyle = '#191412';
    ctx.fillRect(sx, 4, 6, 8);
    ctx.fillStyle = sconceGlow;
    ctx.fillRect(sx + 1, 5, 4, 6);
    ctx.fillStyle = '#e4ac5c';
    ctx.fillRect(sx + 1, 11, 4, 2);
  };
  drawSconce(33);
  drawSconce(57);

  // 3. Snowy Christmas tree on far left (exact detail from real photos!)
  const treeLayers = [
    { ty: 8, tw: 4 },
    { ty: 12, tw: 8 },
    { ty: 17, tw: 12 },
    { ty: 23, tw: 16 },
    { ty: 30, tw: 20 },
    { ty: 38, tw: 22 },
  ];
  for (const l of treeLayers) {
    const tx = Math.floor(12 - l.tw / 2);
    ctx.fillStyle = '#223a30';
    ctx.fillRect(tx, l.ty, l.tw, 7);
    ctx.fillStyle = '#3a5f4e';
    ctx.fillRect(tx + 1, l.ty, Math.max(2, l.tw - 2), 4);
    // Snow flocking pixels
    ctx.fillStyle = '#dce5e1';
    ctx.fillRect(tx + 1, l.ty, 2, 1);
    ctx.fillRect(tx + l.tw - 3, l.ty + 1, 2, 1);
  }
  // Tiny ornaments twinkling gently
  ctx.fillStyle = flicker ? '#f5d88a' : '#e07a3d';
  ctx.fillRect(10, 19, 2, 2);
  ctx.fillRect(15, 27, 2, 2);
  ctx.fillStyle = '#ece8e0';
  ctx.fillRect(7, 33, 2, 2);

  // 4. Back row & front row warm ochre velvet cinema seats
  ctx.fillStyle = '#743b1a';
  ctx.fillRect(26, 22, 18, 12);
  ctx.fillRect(52, 22, 18, 12);
  ctx.fillStyle = '#994e23';
  ctx.fillRect(27, 23, 16, 10);
  ctx.fillRect(53, 23, 16, 10);

  // Front double loveseat bench
  ctx.fillStyle = '#191412';
  ctx.fillRect(21, 32, 58, 32);
  ctx.fillStyle = '#8c441e';
  ctx.fillRect(22, 33, 56, 31);
  ctx.fillStyle = '#b35c2a';
  ctx.fillRect(24, 34, 52, 10);

  const bob = Math.floor(tick / 14) % 2;
  const blink = tick % 48 > 44;

  // Helper to draw seated bust portraits matching each exact Diary Photobooth pose
  const drawBameeBust = (bx: number, by: number, eyes: 'open' | 'happy' | 'wink', holdingBeret = false) => {
    // Black beret + pom-pom + sky-blue ribbon
    ctx.fillStyle = '#191412';
    ctx.fillRect(bx + 2, by, 14, 7);
    ctx.fillStyle = '#25262c';
    ctx.fillRect(bx + 3, by + 1, 12, 5);
    ctx.fillStyle = '#3e404a';
    ctx.fillRect(bx + 5, by + 1, 8, 2);
    // Pom-pom
    ctx.fillStyle = '#ece8e0';
    ctx.fillRect(bx + 7, by - 1, 4, 2);
    // Sky-blue ribbon sides
    ctx.fillStyle = '#8ecae6';
    ctx.fillRect(bx + 1, by + 3, 2, 6);
    ctx.fillRect(bx + 15, by + 3, 2, 6);
    ctx.fillStyle = '#589ec2';
    ctx.fillRect(bx + 1, by + 7, 2, 2);
    ctx.fillRect(bx + 15, by + 7, 2, 2);
    // Dark bob hair
    ctx.fillStyle = '#262123';
    ctx.fillRect(bx + 3, by + 5, 12, 11);
    // Face
    ctx.fillStyle = '#f8d8c0';
    ctx.fillRect(bx + 5, by + 7, 8, 8);
    // Bangs
    ctx.fillStyle = '#262123';
    ctx.fillRect(bx + 5, by + 6, 8, 2);
    ctx.fillRect(bx + 5, by + 8, 2, 1);
    ctx.fillRect(bx + 11, by + 8, 2, 1);
    // Eyes
    ctx.fillStyle = '#191412';
    if (eyes === 'happy' || blink) {
      ctx.fillRect(bx + 6, by + 10, 2, 1);
      ctx.fillRect(bx + 10, by + 10, 2, 1);
    } else if (eyes === 'wink') {
      ctx.fillRect(bx + 6, by + 10, 2, 1);
      ctx.fillRect(bx + 10, by + 10, 1, 2);
    } else {
      ctx.fillRect(bx + 6, by + 10, 1, 2);
      ctx.fillRect(bx + 11, by + 10, 1, 2);
    }
    // Cute blush & braces grin
    ctx.fillStyle = '#e39684';
    ctx.fillRect(bx + 5, by + 12, 1, 1);
    ctx.fillRect(bx + 12, by + 12, 1, 1);
    ctx.fillStyle = '#ece8e0';
    ctx.fillRect(bx + 7, by + 13, 4, 1);
    // White Thai uni blouse
    ctx.fillStyle = '#191412';
    ctx.fillRect(bx + 2, by + 16, 14, 14);
    ctx.fillStyle = '#f5f1e9';
    ctx.fillRect(bx + 3, by + 17, 12, 13);
    ctx.fillStyle = '#d6cfc2';
    ctx.fillRect(bx + 8, by + 17, 2, 12);
    // Optional hand holding beret (Pose 3!)
    if (holdingBeret) {
      ctx.fillStyle = '#f8d8c0';
      ctx.fillRect(bx - 1, by + 10, 3, 7);
      ctx.fillRect(bx, by + 6, 3, 4);
    }
  };

  const drawFoxBust = (
    fx: number,
    fy: number,
    mode: 'normal' | 'lean' | 'kiss' | 'chomp',
    withHood = true
  ) => {
    if (withHood) {
      // Nick Wilde orange fox ears
      ctx.fillStyle = '#191412';
      ctx.fillRect(fx + 2, fy - 3, 4, 4);
      ctx.fillRect(fx + 12, fy - 3, 4, 4);
      ctx.fillStyle = '#e07a3d';
      ctx.fillRect(fx + 3, fy - 2, 2, 3);
      ctx.fillRect(fx + 13, fy - 2, 2, 3);
      // Orange fox hood
      ctx.fillStyle = '#191412';
      ctx.fillRect(fx + 1, fy, 16, 13);
      ctx.fillStyle = '#e07a3d';
      ctx.fillRect(fx + 2, fy + 1, 14, 11);
      ctx.fillStyle = '#f6dfc0';
      ctx.fillRect(fx + 5, fy + 2, 8, 2);
      // Floppy sage-green paw earflaps
      ctx.fillStyle = '#9cb58c';
      ctx.fillRect(fx + 1, fy + 10, 3, 9);
      ctx.fillRect(fx + 14, fy + 10, 3, 9);
      ctx.fillStyle = '#e07a3d';
      ctx.fillRect(fx + 1, fy + 18, 3, 2);
      ctx.fillRect(fx + 14, fy + 18, 3, 2);
    }
    // Hair & face
    ctx.fillStyle = '#262123';
    ctx.fillRect(fx + 4, fy + 5, 10, 4);
    ctx.fillStyle = '#f8d8c0';
    ctx.fillRect(fx + 5, fy + 8, 8, 8);
    // Eyes & expression
    ctx.fillStyle = '#191412';
    if (mode === 'kiss') {
      ctx.fillRect(fx + 6, fy + 11, 2, 1);
      ctx.fillRect(fx + 10, fy + 11, 2, 1);
      // Puckered cheek kiss towards left
      ctx.fillStyle = '#e39684';
      ctx.fillRect(fx + 4, fy + 13, 2, 2);
    } else if (mode === 'chomp') {
      ctx.fillRect(fx + 6, fy + 10, 2, 1);
      ctx.fillRect(fx + 10, fy + 10, 2, 1);
      // Playful wide open mouth biting pizza plushie
      ctx.fillStyle = '#8c2c20';
      ctx.fillRect(fx + 6, fy + 13, 4, 3);
      ctx.fillStyle = '#e39684';
      ctx.fillRect(fx + 7, fy + 15, 2, 1);
    } else if (mode === 'lean' || blink) {
      ctx.fillRect(fx + 6, fy + 11, 2, 1);
      ctx.fillRect(fx + 10, fy + 11, 2, 1);
    } else {
      ctx.fillRect(fx + 6, fy + 10, 1, 2);
      ctx.fillRect(fx + 11, fy + 10, 1, 2);
    }
    // Popcorn-box red/white striped apron over white tee!
    ctx.fillStyle = '#191412';
    ctx.fillRect(fx + 2, fy + 17, 15, 13);
    ctx.fillStyle = '#f5f1e9';
    ctx.fillRect(fx + 3, fy + 18, 13, 12);
    // Red popcorn apron stripes
    ctx.fillStyle = '#c94938';
    ctx.fillRect(fx + 4, fy + 21, 2, 9);
    ctx.fillRect(fx + 8, fy + 21, 2, 9);
    ctx.fillRect(fx + 12, fy + 21, 2, 9);
    // Puffy popcorn butter top of apron
    ctx.fillStyle = '#f5d88a';
    ctx.fillRect(fx + 4, fy + 19, 10, 2);
  };

  const drawPizzaPlush = (px: number, py: number) => {
    ctx.fillStyle = '#191412';
    ctx.fillRect(px, py, 16, 14);
    ctx.fillStyle = '#e4ac5c'; // crust
    ctx.fillRect(px + 1, py + 1, 14, 12);
    ctx.fillStyle = '#f5d88a'; // cheese body
    ctx.fillRect(px + 3, py + 2, 11, 10);
    // Pepperoni dots & cute eye
    ctx.fillStyle = '#c94938';
    ctx.fillRect(px + 5, py + 4, 3, 2);
    ctx.fillRect(px + 10, py + 5, 3, 2);
    ctx.fillStyle = '#191412';
    ctx.fillRect(px + 7, py + 8, 2, 2);
  };

  if (poseIndex === 0) {
    // Pose 1: Sitting side-by-side, Bamee hugging big pizza plushie, Fox in full hood
    drawBameeBust(28, 34 + bob, 'open');
    drawFoxBust(50, 32 + bob, 'normal', true);
    drawPizzaPlush(24, 48 + bob);
  } else if (poseIndex === 1) {
    // Pose 2: Fox leaning affectionately onto Bamee's shoulder
    drawBameeBust(30, 34 + bob, 'happy');
    drawFoxBust(46, 36 + bob, 'lean', true);
    drawPizzaPlush(26, 52 + bob);
  } else if (poseIndex === 2) {
    // Pose 3: Fox kissing Bamee's cheek while she holds her beret
    drawBameeBust(30, 34 + bob, 'happy', true);
    drawFoxBust(45, 35 + bob, 'kiss', false);
    if (bob === 1) {
      drawPixelGrid(ctx, PROP_HEART_AMBER, 44, 24, { scale: 1 });
    }
  } else {
    // Pose 4: Cheek-to-cheek playful bite on the pizza plushie!
    drawBameeBust(29, 34 + bob, 'wink');
    drawFoxBust(47, 35 + bob, 'chomp', true);
    drawPizzaPlush(32, 47 + bob);
  }

  // Crisp film frame badge in top-right corner ("01".."04")
  ctx.fillStyle = 'rgba(22, 21, 19, 0.8)';
  ctx.fillRect(w - 15, 3, 12, 9);
  drawPixelText(ctx, `0${poseIndex + 1}`, w - 13, 5, '#f5d88a', 1);

  // Brief warm camera shutter flash wipe on pose transition
  if (flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(247, 232, 198, ${Math.min(0.75, flashAlpha)})`;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}

// ============================================================================
// CRISP 3x5 / 4x5 BITMAP PIXEL FONT FOR IN-CANVAS CINEMA MARQUEES
// ============================================================================

const BITMAP_FONT: Record<string, readonly string[]> = {
  A: ['.1.', '1.1', '111', '1.1', '1.1'],
  B: ['11.', '1.1', '11.', '1.1', '11.'],
  C: ['.11', '1..', '1..', '1..', '.11'],
  D: ['11.', '1.1', '1.1', '1.1', '11.'],
  E: ['111', '1..', '11.', '1..', '111'],
  F: ['111', '1..', '11.', '1..', '1..'],
  G: ['.11', '1..', '1.1', '1.1', '.11'],
  H: ['1.1', '1.1', '111', '1.1', '1.1'],
  I: ['111', '.1.', '.1.', '.1.', '111'],
  J: ['..1', '..1', '..1', '1.1', '.1.'],
  K: ['1.1', '1.1', '11.', '1.1', '1.1'],
  L: ['1..', '1..', '1..', '1..', '111'],
  M: ['1.1', '111', '111', '1.1', '1.1'],
  N: ['111', '1.1', '1.1', '1.1', '1.1'],
  O: ['.1.', '1.1', '1.1', '1.1', '.1.'],
  P: ['11.', '1.1', '11.', '1..', '1..'],
  Q: ['.1.', '1.1', '1.1', '111', '..1'],
  R: ['11.', '1.1', '11.', '1.1', '1.1'],
  S: ['.11', '1..', '.1.', '..1', '11.'],
  T: ['111', '.1.', '.1.', '.1.', '.1.'],
  U: ['1.1', '1.1', '1.1', '1.1', '111'],
  V: ['1.1', '1.1', '1.1', '1.1', '.1.'],
  W: ['1.1', '1.1', '111', '111', '1.1'],
  X: ['1.1', '1.1', '.1.', '1.1', '1.1'],
  Y: ['1.1', '1.1', '.1.', '.1.', '.1.'],
  Z: ['111', '..1', '.1.', '1..', '111'],
  '0': ['111', '1.1', '1.1', '1.1', '111'],
  '1': ['.1.', '11.', '.1.', '.1.', '111'],
  '2': ['111', '..1', '111', '1..', '111'],
  '3': ['111', '..1', '.11', '..1', '111'],
  '4': ['1.1', '1.1', '111', '..1', '..1'],
  '5': ['111', '1..', '111', '..1', '111'],
  '6': ['111', '1..', '111', '1.1', '111'],
  '7': ['111', '..1', '..1', '.1.', '.1.'],
  '8': ['111', '1.1', '111', '1.1', '111'],
  '9': ['111', '1.1', '111', '..1', '111'],
  ',': ['...', '...', '...', '.1.', '1..'],
  '.': ['...', '...', '...', '...', '.1.'],
  '·': ['...', '...', '.1.', '...', '...'],
  '&': ['.1.', '1.1', '.1.', '1.1', '.11'],
  ':': ['...', '.1.', '...', '.1.', '...'],
  '-': ['...', '...', '111', '...', '...'],
  '+': ['...', '.1.', '111', '.1.', '...'],
  '/': ['..1', '..1', '.1.', '1..', '1..'],
  ' ': ['...', '...', '...', '...', '...'],
};

export function measurePixelText(text: string, scale = 1): number {
  const upper = text.toUpperCase();
  return Math.max(0, upper.length * 4 - 1) * scale;
}

export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1
): void {
  const upper = text.toUpperCase();
  ctx.fillStyle = color;
  let cursorX = Math.round(x);
  const baseY = Math.round(y);
  for (let i = 0; i < upper.length; i++) {
    const glyph = BITMAP_FONT[upper[i]] ?? BITMAP_FONT[' '];
    for (let r = 0; r < glyph.length; r++) {
      const row = glyph[r];
      for (let c = 0; c < row.length; c++) {
        if (row[c] === '1') {
          ctx.fillRect(cursorX + c * scale, baseY + r * scale, scale, scale);
        }
      }
    }
    cursorX += 4 * scale;
  }
}
