import { useEffect, useRef, useState } from 'react';
import { Film, Ticket, VolumeX } from 'lucide-react';
import { COUPLE, TOTAL_HOURS } from '../data/story';
import { retroAudio } from '../engine/retroAudio';
import { PixelSpriteBadge } from './PixelSpriteBadge';

interface CinemaIntroCurtainProps {
  onEnter: (withAudio: boolean) => void;
}

/**
 * Vintage 35mm Film Leader Countdown (3 -> 2 -> 1) + Ticket Tear Gate.
 * Clicking the primary ticket button cleanly unlocks browser Web Audio and starts
 * the cozy 8-bit cinema melody from the very first moment inside the lobby.
 */
export function CinemaIntroCurtain({ onEnter }: CinemaIntroCurtainProps) {
  const [phase, setPhase] = useState<'gate' | 'countdown'>('gate');
  const [count, setCount] = useState<3 | 2 | 1>(3);
  const [audioChoice, setAudioChoice] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const startCountdown = (withAudio: boolean) => {
    setAudioChoice(withAudio);
    if (withAudio) {
      retroAudio.setMuted(false);
      retroAudio.unlock();
      retroAudio.playShutter();
    } else {
      retroAudio.setMuted(true);
    }
    setPhase('countdown');
    setCount(3);
  };

  // Drive crisp 3 -> 2 -> 1 film leader cadence (~1.5s total)
  useEffect(() => {
    if (phase !== 'countdown') return;

    const t1 = window.setTimeout(() => {
      if (audioChoice) retroAudio.playUiClick();
      setCount(2);
    }, 480);

    const t2 = window.setTimeout(() => {
      if (audioChoice) retroAudio.playUiClick();
      setCount(1);
    }, 960);

    const t3 = window.setTimeout(() => {
      if (audioChoice) {
        retroAudio.playCorrect();
        retroAudio.startCozyBgmIfActive();
      }
      onEnter(audioChoice);
    }, 1480);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [phase, audioChoice, onEnter]);

  // Draw crisp retro SMPTE-style 35mm film countdown circle on canvas
  useEffect(() => {
    if (phase !== 'countdown') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const elapsed = (now - start) % 480;
      const sweep = (elapsed / 480) * Math.PI * 2;

      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.fillStyle = '#12110f';
      ctx.fillRect(0, 0, w, h);

      // Side 35mm sprocket holes
      ctx.fillStyle = '#efe9de';
      for (let sy = 14; sy < h - 10; sy += 24) {
        ctx.fillRect(10, sy, 10, 12);
        ctx.fillRect(w - 20, sy, 10, 12);
      }

      // Film frame inner mat
      ctx.fillStyle = '#1c1a18';
      ctx.fillRect(30, 14, w - 60, h - 28);

      // Sweeping clock radar wedge
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 86, -Math.PI / 2, -Math.PI / 2 + sweep);
      ctx.closePath();
      ctx.fillStyle = 'rgba(224, 122, 61, 0.14)';
      ctx.fill();
      ctx.restore();

      // Crosshairs & concentric leader circles
      ctx.strokeStyle = 'rgba(239, 233, 222, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(30, cy);
      ctx.lineTo(w - 30, cy);
      ctx.moveTo(cx, 14);
      ctx.lineTo(cx, h - 14);
      ctx.stroke();

      ctx.strokeStyle = '#efe9de';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 72, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#e07a3d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 58, 0, Math.PI * 2);
      ctx.stroke();

      // Bold countdown numeral
      ctx.fillStyle = '#efe9de';
      ctx.font = '500 68px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(count), cx, cy + 3);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [phase, count]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#12110f] px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-label="เปิดม่านโรงหนัง 10,080 ชั่วโมง"
    >
      {phase === 'gate' ? (
        <div className="animate-enter w-full max-w-[480px] rounded-[16px] border border-[rgba(239,233,222,0.12)] bg-[#1c1a18] p-6 sm:p-8 text-center space-y-6">
          {/* Top Cinema Strip Label */}
          <div className="flex items-center justify-center gap-2 font-mono-tabular text-[12px] text-[#e07a3d]">
            <Film className="h-4 w-4" strokeWidth={1.5} />
            <span>
              Diary Cinema · Screen 01 · {COUPLE.milestoneLabel}
            </span>
          </div>

          {/* Pixel Art Family Cast Lineup */}
          <div className="flex items-end justify-center gap-3 rounded-[12px] border border-[rgba(239,233,222,0.08)] bg-[#161513] py-5 px-4">
            <PixelSpriteBadge character="kayam" scale={3} />
            <PixelSpriteBadge character="bamee" mood="idle" scale={3} />
            <PixelSpriteBadge character="fox" mood="idle" scale={3} />
            <PixelSpriteBadge character="pungpui" scale={3} />
          </div>

          {/* Copy */}
          <div className="space-y-2">
            <p className="font-mono-tabular text-[13px] text-[#8a847a]">
              Admit Two · {COUPLE.senderCall} &amp; {COUPLE.recipientCall} ({COUPLE.recipientName})
            </p>
            <h1 className="text-[28px] sm:text-[32px] font-medium leading-[1.15] tracking-[-0.02em] text-[#efe9de]">
              {TOTAL_HOURS.toLocaleString('en-US')} ชั่วโมงกับอ้วน
            </h1>
            <p className="mx-auto max-w-sm text-[14px] leading-[1.6] text-[#aaa398]">
              ตั๋วรอบพิเศษสำหรับ {COUPLE.recipientName} พร้อมแล้ว ฉีกตั๋วเข้าโถงโรงหนัง Pixel Art เพื่อเดินเก็บความทรงจำทั้ง 4 ด่านกัน
            </p>
          </div>

          {/* Primary + Quiet Secondary Action (Unslop rule) */}
          <div className="flex flex-col items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => startCountdown(true)}
              className="ui-btn-accent flex h-11 w-full items-center justify-center gap-2 px-5 text-[15px]"
            >
              <Ticket className="h-4 w-4" strokeWidth={1.5} />
              <span>ฉีกตั๋วเข้าโรง (เปิดเพลง 8-bit)</span>
            </button>

            <button
              type="button"
              onClick={() => startCountdown(false)}
              className="flex items-center gap-1.5 py-1 text-[13px] text-[#8a847a] transition-colors hover:text-[#efe9de]"
            >
              <VolumeX className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>เข้าโรงแบบปิดเสียง</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="animate-enter flex flex-col items-center gap-4">
          <div className="overflow-hidden rounded-[12px] border border-[rgba(239,233,222,0.14)] bg-[#12110f]">
            <canvas
              ref={canvasRef}
              width={320}
              height={220}
              className="block w-[280px] sm:w-[320px] h-auto"
              aria-label={`กำลังนับถอยหลังเข้าโรงหนัง ${count}`}
            />
          </div>
          <p className="font-mono-tabular text-[13px] text-[#aaa398]">
            Reel 01 · Loading 10,080 hours...
          </p>
        </div>
      )}
    </div>
  );
}
