export type StationId = 'ticket' | 'arcade' | 'photobooth' | 'screening';

export interface StationMeta {
  id: StationId;
  order: number;
  code: string;
  title: string;
  subtitle: string;
  hoursReward: number;
  hubX: number; // Native pixel x coordinate in 480x220 Cinema Hub
  hubLabel: string;
  foxHint: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: readonly string[];
  correctIndex: number;
  wrongFeedback: string;
  correctFeedback: string;
}

export interface MediaMemory {
  id: string;
  title: string;
  caption: string;
  src: string;
  type: 'image' | 'video';
  group: 'cinema' | 'mirror' | 'candid' | 'reel';
  aspect: 'landscape' | 'portrait';
  poseIndex?: 0 | 1 | 2 | 3;
}

export const TOTAL_HOURS = 10_080;
export const HOURS_PER_STATION = 2_520;
export const TOTAL_MONTHS = 14;
export const ARCADE_TARGET_SCORE = 14;

export const COUPLE = {
  recipientNickname: 'อ้วน',
  recipientName: 'My Bamee',
  senderCall: 'เค้า',
  recipientCall: 'อ้วน',
  milestoneLabel: '1 ปี 2 เดือน',
  ticketSerial: '01Y02M-10080',
  mirrorQuote: 'I look really good today',
} as const;

export const STATIONS: readonly StationMeta[] = [
  {
    id: 'ticket',
    order: 1,
    code: '01',
    title: 'ตู้ตรวจตั๋ว 10,080 ชม.',
    subtitle: 'ตอบคำถาม 3 ข้อเพื่อตอกตั๋วเข้าโรงฉาย',
    hoursReward: HOURS_PER_STATION,
    hubX: 82,
    hubLabel: 'BOX OFFICE',
    foxHint: 'อ้วน มาเช็กตั๋วก่อนเข้าโรงกัน มีคำถาม 3 ข้อเรื่องของเรา',
  },
  {
    id: 'arcade',
    order: 2,
    code: '02',
    title: 'ซุ้มป๊อปคอร์น & พิซซ่า',
    subtitle: 'เก็บของกินหน้าโรงครบ 14 ชิ้นแทน 14 เดือน',
    hoursReward: HOURS_PER_STATION,
    hubX: 186,
    hubLabel: 'SNACK BAR',
    foxHint: 'รับป๊อปคอร์นกับพิซซ่าให้ครบ 14 ชิ้นนะอ้วน ระวังม้วนฟิล์มไหม้ด้วย',
  },
  {
    id: 'photobooth',
    order: 3,
    code: '03',
    title: 'ตู้ Diary Photobooth Lab',
    subtitle: 'แปลงรูปและวิดีโอจริงเป็น ASCII 10080, Pixel Art และ Dither',
    hoursReward: HOURS_PER_STATION,
    hubX: 292,
    hubLabel: 'PHOTOBOOTH',
    foxHint: 'ลองกดสลับฟิลเตอร์ดูรูปกับคลิป 4-cut ของเราสิอ้วน แปลงสดด้วยโค้ดล้วนเลย',
  },
  {
    id: 'screening',
    order: 4,
    code: '04',
    title: 'กระจกหน้าตู้ & ห้องฉาย Screen 01',
    subtitle: 'มุมกระจก I look really good today และรอบฉายจดหมายลับ',
    hoursReward: HOURS_PER_STATION,
    hubX: 398,
    hubLabel: 'SCREEN 01',
    foxHint: 'จุดสุดท้ายแล้วอ้วน เข้าไปดูรอบฉายพิเศษ 10,080 ชั่วโมงกัน',
  },
] as const;

export const QUIZ_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'kayam-horns',
    question: 'กะหย่ำมีกี่เขา',
    options: ['2 เขา', '3 เขา', '4 เขา', 'ไม่มีเขา'],
    correctIndex: 1,
    wrongFeedback: 'อ้วน นับเขากะหย่ำใหม่อีกรอบซิ',
    correctFeedback: 'ถูกต้อง กะหย่ำมี 3 เขาเป๊ะเลยอ้วน',
  },
  {
    id: 'pungpui-head',
    question: 'บนหัวพุงพุ้ยมีอะไรติดอยู่',
    options: ['ปลาดาว', 'โบว์สีฟ้า', 'หอยเชลล์', 'หมวกจิ้งจอก'],
    correctIndex: 0,
    wrongFeedback: 'ยังไม่ใช่ ลองนึกถึงของบนหัวพุงพุ้ยดีๆ นะอ้วน',
    correctFeedback: 'ใช่เลย ปลาดาวบนหัวพุงพุ้ย เค้าแอบวางไว้บนเคาน์เตอร์ในโรงด้วยนะ',
  },
  {
    id: 'photobooth-shirt',
    question: 'Photobooth ที่ถ่ายด้วยกันล่าสุดเค้าใส่เสื้อสีอะไร',
    options: ['ดำ', 'ขาว', 'ส้ม', 'เทา'],
    correctIndex: 1,
    wrongFeedback: 'เอ๊ สีนั้นไม่ใช่เสื้อวันนั้นนะอ้วน ลองนึกตอนใส่หมวกจิ้งจอกดู',
    correctFeedback: 'แม่นมาก เสื้อสีขาวคู่กับหมวกจิ้งจอกส้ม ตรวจตั๋วผ่านครบแล้ว',
  },
] as const;

export const MEDIA_MEMORIES: readonly MediaMemory[] = [
  {
    id: 'reel-live-4cut',
    title: 'Live 4-Cut Film',
    caption: 'คลิป 4 ช็อตขยับได้จริงจาก Diary Photobooth',
    src: '/media/reel-live-4cut.mp4',
    type: 'video',
    group: 'reel',
    aspect: 'portrait',
  },
  {
    id: 'cinema-pose-1',
    title: 'Frame 01 · พิซซ่ากับจิ้งจอก',
    caption: 'เบเร่ต์ริบบิ้นฟ้ากอดหมอนพิซซ่า กับหมวกจิ้งจอกผ้ากันเปื้อนป๊อปคอร์น',
    src: '/media/cinema-pose-1.jpg',
    type: 'image',
    group: 'cinema',
    aspect: 'landscape',
    poseIndex: 0,
  },
  {
    id: 'cinema-pose-2',
    title: 'Frame 02 · ซบไหล่ข้างต้นคริสต์มาส',
    caption: 'ไฟโรงหนังอุ่นๆ กับเก้าอี้แถวหน้าของอ้วนและเค้า',
    src: '/media/cinema-pose-2.jpg',
    type: 'image',
    group: 'cinema',
    aspect: 'landscape',
    poseIndex: 1,
  },
  {
    id: 'cinema-pose-3',
    title: 'Frame 03 · แอบจุ๊บแก้ม',
    caption: 'จับหมวกเบเร่ต์ยังไม่ทันเสร็จ โดนจุ๊บแก้มไปก่อนหนึ่งช็อต',
    src: '/media/cinema-pose-3.jpg',
    type: 'image',
    group: 'cinema',
    aspect: 'landscape',
    poseIndex: 2,
  },
  {
    id: 'cinema-pose-4',
    title: 'Frame 04 · งับหมอนพิซซ่า',
    caption: 'ช็อตสุดท้ายแบบป่วนๆ ตามสไตล์ไอตัวป่วน',
    src: '/media/cinema-pose-4.jpg',
    type: 'image',
    group: 'cinema',
    aspect: 'landscape',
    poseIndex: 3,
  },
  {
    id: 'photobooth-strip',
    title: 'Diary Photobooth 4-Cut',
    caption: 'แผ่นฟิล์มรวม 4 ท่าฉบับเต็มของวันนั้น',
    src: '/media/photobooth-strip.jpg',
    type: 'image',
    group: 'cinema',
    aspect: 'portrait',
  },
  {
    id: 'reel-poses',
    title: 'Cinema Flipbook',
    caption: 'คลิปสลับ 4 ช็อตเต็มจอในโรงหนัง',
    src: '/media/reel-poses.mp4',
    type: 'video',
    group: 'reel',
    aspect: 'landscape',
  },
  {
    id: 'reel-strip',
    title: 'Film Strip Loop',
    caption: 'ฟิล์มสตริป 4 ช็อตแบบวนลูป',
    src: '/media/reel-strip.mp4',
    type: 'video',
    group: 'reel',
    aspect: 'portrait',
  },
  {
    id: 'mirror-1',
    title: 'Mirror 01 · I look really good today',
    caption: 'เซลฟี่หน้ากระจกโค้งสีแดงก่อนเข้าตู้',
    src: '/media/mirror-1.jpg',
    type: 'image',
    group: 'mirror',
    aspect: 'portrait',
  },
  {
    id: 'mirror-2',
    title: 'Mirror 02 · หมวกจิ้งจอกพร้อม',
    caption: 'สองคนหน้ากระจกกับพร็อพเต็มโต๊ะ',
    src: '/media/mirror-2.jpg',
    type: 'image',
    group: 'mirror',
    aspect: 'portrait',
  },
  {
    id: 'mirror-3',
    title: 'Mirror 03 · แอบมองอ้วน',
    caption: 'อ้วนโฟกัสกล้อง ส่วนเค้าโฟกัสอ้วน',
    src: '/media/mirror-3.jpg',
    type: 'image',
    group: 'mirror',
    aspect: 'portrait',
  },
  {
    id: 'candid-parking',
    title: 'After Credits · ลานจอดรถ',
    caption: 'ช็อตแคนดิดน่ารักๆ หลังเดินออกมาด้วยกัน',
    src: '/media/candid-parking.jpg',
    type: 'image',
    group: 'candid',
    aspect: 'portrait',
  },
] as const;

export const LOVE_LETTER = {
  heading: 'รอบฉายพิเศษ · 10,080 ชั่วโมง',
  fromLabel: 'จาก เค้า ถึง อ้วน (My Bamee)',
  body: 'สวัสดีอ้วน ทุกวันนี้เค้ามีความสุขมากๆ และ รู้สึกโชคดีมากๆ เหมือนกันที่ได้เจอกับอ้วนนะ เราผ่านเรื่องราวหลายๆเรื่องมาจนถึงตอนนี้ เค้ามีความทรงจำดีๆมากมายเพราะอ้วน ได้ลองทำอะไรใหม่ๆเพราะอ้วน ขอบคุณที่เข้ามาปั่นป่วนนะ ไอตัวป่วน รักมากๆ ไม่อยากพิมพ์ยาวๆ เท่าไหร่ เพราะรู้สึกว่าความรักของเค้ามันพูดผ่านตัวหนังสือไม่ได้หรอก เพราะมันเกินคำบรรยาย 5555555 สุขสันต์วันครบรอบคั้บ My Bamee',
  signoff: '1 ปี 2 เดือน · 10,080 ชั่วโมง และจะสะสมต่อไปเรื่อยๆ',
} as const;

export function calculateUnlockedHours(completed: readonly StationId[]): number {
  const unique = new Set(completed);
  return Math.min(TOTAL_HOURS, unique.size * HOURS_PER_STATION);
}
