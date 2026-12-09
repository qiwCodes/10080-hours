import { useEffect, useRef, useState } from 'react';
import { Check, Download, Sparkles, X } from 'lucide-react';
import { downloadBonusFamilyPng, renderBonusFamilyCanvas } from '../engine/customFourCut';
import { retroAudio } from '../engine/retroAudio';

interface BonusFamilyModalProps {
  onClose: () => void;
}

export function BonusFamilyModal({ onClose }: BonusFamilyModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let tick = 0;
    let last = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 110) return;
      last = now;
      renderBonusFamilyCanvas(canvas, tick++);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleSave = () => {
    retroAudio.playShutter();
    downloadBonusFamilyPng();
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0b0a]/85 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bonus-family-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-enter w-full max-w-[620px] overflow-hidden rounded-[16px] border border-[#e07a3d]/35 bg-[#1c1a18]">
        <div className="flex items-center justify-between border-b border-[rgba(239,233,222,0.08)] bg-[#161513] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#e07a3d]" strokeWidth={1.5} />
            <h2 id="bonus-family-title" className="text-[16px] font-medium text-[#efe9de]">
              ฉากโบนัสลับ · ครอบครัว 4 ตัว
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[rgba(239,233,222,0.08)] bg-[#262421] text-[#aaa398] hover:text-[#efe9de]"
            aria-label="ปิดหน้าต่างฉากโบนัส"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="overflow-hidden rounded-[10px] border border-[rgba(239,233,222,0.12)] bg-[#12110f]">
            <canvas
              ref={canvasRef}
              width={576}
              height={368}
              className="pixel-canvas block w-full h-auto"
              aria-label="ภาพโบนัสครอบครัว 4 ตัว เค้า อ้วน กะหย่ำ และพุงพุ้ย"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <p className="text-[15px] font-medium text-[#efe9de]">
                เก็บปลาดาวครบ 3 ดวงแล้วอ้วน
              </p>
              <p className="text-[13px] text-[#aaa398]">
                ปลดล็อกภาพครอบครัวครบทีม: อ้วน · เค้า · น้องกะหย่ำ 3 เขา · น้องพุงพุ้ยปลาดาว
              </p>
            </div>
            <button
              type="button"
              onClick={handleSave}
              className="ui-btn-primary flex h-10 shrink-0 items-center justify-center gap-2 px-4 text-[14px]"
            >
              {saved ? (
                <>
                  <Check className="h-4 w-4 text-[#16a34a]" strokeWidth={1.5} />
                  <span>บันทึกแล้ว</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" strokeWidth={1.5} />
                  <span>บันทึกภาพ (.png)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
