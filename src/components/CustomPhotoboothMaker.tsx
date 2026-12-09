import { useEffect, useRef, useState } from 'react';
import { Camera, Check, Download, RotateCcw, Shuffle } from 'lucide-react';
import {
  CUSTOM_COMPANION_LABELS,
  CUSTOM_POSE_LABELS,
  CUSTOM_THEME_LABELS,
  downloadCustomFourCutStrip,
  drawCustomPhotoboothShot,
  renderCustomFourCutStrip,
  type CustomCompanion,
  type CustomShotConfig,
  type CustomStripTheme,
} from '../engine/customFourCut';
import { retroAudio } from '../engine/retroAudio';

interface CustomPhotoboothMakerProps {
  onShotSnapped?: () => void;
}

export function CustomPhotoboothMaker({ onShotSnapped }: CustomPhotoboothMakerProps) {
  const [shots, setShots] = useState<(CustomShotConfig | null)[]>([null, null, null, null]);
  const [activeSlot, setActiveSlot] = useState(0);
  const [pose, setPose] = useState<0 | 1 | 2 | 3>(0);
  const [companion, setCompanion] = useState<CustomCompanion>('both');
  const [theme, setTheme] = useState<CustomStripTheme>('classic');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashAlpha, setFlashAlpha] = useState(0);
  const [saved, setSaved] = useState(false);

  const viewfinderRef = useRef<HTMLCanvasElement | null>(null);
  const stripCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const filledCount = shots.filter(Boolean).length;
  const allFilled = filledCount === 4;

  // Live animated viewfinder canvas (96x64 scaled 4x = 384x256!)
  useEffect(() => {
    const canvas = viewfinderRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let tick = 0;
    let last = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 95) return;
      last = now;
      ctx.imageSmoothingEnabled = false;
      drawCustomPhotoboothShot(ctx, { pose, companion }, tick++, 0, 0, 4, flashAlpha);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [pose, companion, flashAlpha]);

  // Live 4-Cut Film Strip preview canvas
  useEffect(() => {
    const canvas = stripCanvasRef.current;
    if (!canvas) return;
    renderCustomFourCutStrip(canvas, shots, theme, 10);
  }, [shots, theme]);

  // Decay flash overlay smoothly
  useEffect(() => {
    if (flashAlpha <= 0) return;
    const timer = window.setTimeout(() => {
      setFlashAlpha((a) => (a <= 0.15 ? 0 : a - 0.25));
    }, 55);
    return () => window.clearTimeout(timer);
  }, [flashAlpha]);

  const handleSnapWithCountdown = () => {
    if (countdown !== null) return;
    retroAudio.unlock();
    retroAudio.playUiClick();
    setCountdown(3);

    window.setTimeout(() => {
      retroAudio.playUiClick();
      setCountdown(2);
    }, 360);

    window.setTimeout(() => {
      retroAudio.playUiClick();
      setCountdown(1);
    }, 720);

    window.setTimeout(() => {
      retroAudio.playShutter();
      setCountdown(null);
      setFlashAlpha(0.85);
      setShots((prev) => {
        const next = [...prev];
        next[activeSlot] = { pose, companion };
        return next;
      });
      setActiveSlot((s) => (s + 1) % 4);
      onShotSnapped?.();
    }, 1080);
  };

  const handleAutoFillFour = () => {
    retroAudio.unlock();
    retroAudio.playShutter();
    setFlashAlpha(0.75);
    setShots([
      { pose: 0, companion: 'kayam' },
      { pose: 1, companion: 'pungpui' },
      { pose: 2, companion: 'pizza' },
      { pose: 3, companion: 'both' },
    ]);
    setActiveSlot(0);
    onShotSnapped?.();
  };

  const handleReset = () => {
    retroAudio.playUiClick();
    setShots([null, null, null, null]);
    setActiveSlot(0);
  };

  const handleDownload = () => {
    retroAudio.unlock();
    retroAudio.playStationClear();
    downloadCustomFourCutStrip(shots, theme);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: Live Viewfinder + Pose/Companion Controls (7 cols) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="relative overflow-hidden rounded-[12px] border border-[rgba(239,233,222,0.12)] bg-[#12110f]">
          <div className="flex items-center justify-between border-b border-[rgba(239,233,222,0.08)] bg-[#161513] px-3 py-2">
            <span className="font-mono-tabular text-[12px] text-[#efe9de]">
              Viewfinder · ช่องที่ 0{activeSlot + 1} / 04
            </span>
            <span className="font-mono-tabular text-[11px] text-[#e07a3d]">
              {filledCount}/4 shots
            </span>
          </div>

          <div className="relative">
            <canvas
              ref={viewfinderRef}
              width={384}
              height={256}
              className="pixel-canvas block w-full h-auto"
              aria-label="ช่องมองภาพตู้ถ่ายรูป Pixel Art 4-Cut"
            />
            {countdown !== null && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#12110f]/45">
                <span className="font-mono-tabular text-[64px] font-medium text-[#efe9de]">
                  {countdown}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Pose & Companion Selectors */}
        <div className="ui-raised rounded-[12px] p-4 space-y-4">
          <div className="space-y-2">
            <p className="text-[13px] font-medium text-[#aaa398]">เลือกท่าโพส</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CUSTOM_POSE_LABELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    retroAudio.playUiClick();
                    setPose(item.id);
                  }}
                  className={`rounded-[8px] border px-2.5 py-2 text-[13px] transition-colors ${
                    pose === item.id
                      ? 'border-[#e07a3d] bg-[#2a221c] text-[#efe9de] font-medium'
                      : 'border-[rgba(239,233,222,0.08)] bg-[#1c1a18] text-[#aaa398] hover:text-[#efe9de]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[13px] font-medium text-[#aaa398]">พาเพื่อนร่วมเฟรม</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {CUSTOM_COMPANION_LABELS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    retroAudio.playUiClick();
                    setCompanion(item.id);
                  }}
                  className={`rounded-[8px] border px-2.5 py-2 text-[13px] transition-colors ${
                    companion === item.id
                      ? 'border-[#e07a3d] bg-[#2a221c] text-[#efe9de] font-medium'
                      : 'border-[rgba(239,233,222,0.08)] bg-[#1c1a18] text-[#aaa398] hover:text-[#efe9de]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[13px] font-medium text-[#aaa398]">สีกรอบฟิล์ม</p>
            <div className="grid grid-cols-3 gap-2">
              {CUSTOM_THEME_LABELS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    retroAudio.playUiClick();
                    setTheme(t.id);
                  }}
                  className={`rounded-[8px] border px-2.5 py-2 text-[12px] transition-colors ${
                    theme === t.id
                      ? 'border-[#e07a3d] bg-[#2a221c] text-[#efe9de] font-medium'
                      : 'border-[rgba(239,233,222,0.08)] bg-[#1c1a18] text-[#aaa398] hover:text-[#efe9de]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Shutter Action Row */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={countdown !== null}
              onClick={handleSnapWithCountdown}
              className="ui-btn-accent flex h-10 flex-1 items-center justify-center gap-2 px-4 text-[14px] disabled:opacity-50"
            >
              <Camera className="h-4 w-4" strokeWidth={1.5} />
              <span>
                {countdown !== null ? `กำลังนับ ${countdown}...` : `กดถ่ายช่องที่ 0${activeSlot + 1} (3-2-1 แชะ)`}
              </span>
            </button>

            <button
              type="button"
              disabled={countdown !== null}
              onClick={handleAutoFillFour}
              className="ui-btn-secondary flex h-10 items-center gap-1.5 px-3 text-[13px]"
              title="จัดครบ 4 ท่าพร้อมกะหย่ำและพุงพุ้ยให้อัตโนมัติ"
            >
              <Shuffle className="h-4 w-4" strokeWidth={1.5} />
              <span>สุ่มครบ 4 ช่อง</span>
            </button>

            {filledCount > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="ui-btn-secondary flex h-10 w-10 items-center justify-center"
                title="ล้างฟิล์มถ่ายใหม่"
                aria-label="ล้างฟิล์มถ่ายใหม่"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right: Live Printable 4-Cut Film Strip Preview + PNG Download (5 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-3">
        <div className="ui-raised flex flex-col items-center gap-3 rounded-[12px] p-4">
          <div className="flex w-full items-center justify-between">
            <p className="text-[14px] font-medium text-[#efe9de]">แผ่นฟิล์ม 4-Cut ของเรา</p>
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlot(idx)}
                  className={`h-6 w-6 rounded-[4px] font-mono-tabular text-[11px] transition-colors ${
                    activeSlot === idx
                      ? 'bg-[#e07a3d] text-[#161513] font-medium'
                      : shots[idx]
                        ? 'bg-[#2a221c] text-[#4cc38a] border border-[#4cc38a]/35'
                        : 'bg-[#1c1a18] text-[#8a847a] border border-[rgba(239,233,222,0.08)]'
                  }`}
                  title={`เลือกช่องที่ ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full max-w-[260px] overflow-hidden rounded-[8px] border border-[rgba(239,233,222,0.12)] bg-[#12110f]">
            <canvas
              ref={stripCanvasRef}
              width={592}
              height={888}
              className="pixel-canvas block w-full h-auto"
              aria-label="ตัวอย่างแผ่นฟิล์ม 4-Cut การ์ตูน Pixel ที่ถ่ายเอง"
            />
          </div>

          <button
            type="button"
            disabled={!allFilled}
            onClick={handleDownload}
            className="ui-btn-primary flex h-10 w-full items-center justify-center gap-2 px-4 text-[14px] disabled:cursor-not-allowed disabled:opacity-45"
          >
            {saved ? (
              <>
                <Check className="h-4 w-4 text-[#16a34a]" strokeWidth={1.5} />
                <span>บันทึกฟิล์ม 4-Cut แล้ว</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" strokeWidth={1.5} />
                <span>{allFilled ? 'บันทึกฟิล์ม 4-Cut (.png)' : `ถ่ายให้ครบ 4 ช่องก่อน (${filledCount}/4)`}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
