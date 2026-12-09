import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Download, Film, Sparkles } from 'lucide-react';
import { COUPLE, HOURS_PER_STATION, LOVE_LETTER, MEDIA_MEMORIES, TOTAL_HOURS } from '../data/story';
import {
  createFilterScratchBuffers,
  renderFilteredMedia,
  type CodeFilterMode,
  type FilterScratchBuffers,
} from '../engine/codeFilters';
import { renderPixelCartoonMemory } from '../engine/pixelCartoonScenes';
import { retroAudio } from '../engine/retroAudio';
import { downloadKeepsakeTicket, renderKeepsakeTicketCanvas } from '../engine/ticketGenerator';
import { PixelPhotoboothVignette, PixelSpriteBadge } from './PixelSpriteBadge';

interface StationMirrorScreeningProps {
  alreadyCleared: boolean;
  totalCompletedBefore: number;
  onComplete: () => void;
  onClose: () => void;
}

type MirrorViewMode = 'cartoon' | 'ascii' | 'original';

const MIRROR_MEMORIES = MEDIA_MEMORIES.filter(
  (m) => m.group === 'mirror' || m.group === 'candid'
);

export function StationMirrorScreening({
  alreadyCleared,
  totalCompletedBefore,
  onComplete,
  onClose,
}: StationMirrorScreeningProps) {
  const [act, setAct] = useState<'mirror' | 'screening'>(alreadyCleared ? 'screening' : 'mirror');
  const [mirrorIdx, setMirrorIdx] = useState(0);
  const [mirrorMode, setMirrorMode] = useState<MirrorViewMode>('cartoon');
  const [revealCount, setRevealCount] = useState(0);
  const [ticketSaved, setTicketSaved] = useState(false);

  const mirrorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mirrorBuffersRef = useRef<FilterScratchBuffers | null>(null);
  const ticketCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeMirror = MIRROR_MEMORIES[mirrorIdx] ?? MIRROR_MEMORIES[0];
  const letterChars = Array.from(LOVE_LETTER.body);
  const fullLetterVisible = revealCount >= letterChars.length;

  // Render selected mirror selfie / candid shot as animated Pixel Cartoon OR ASCII / Original
  useEffect(() => {
    if (act !== 'mirror') return;
    const canvas = mirrorCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (mirrorMode === 'cartoon') {
      let raf = 0;
      let tick = 0;
      let last = 0;
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        if (now - last < 95) return;
        last = now;
        renderPixelCartoonMemory(ctx, activeMirror.id, tick++, canvas.width, canvas.height);
      };
      raf = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf);
    }

    if (!mirrorBuffersRef.current) {
      mirrorBuffersRef.current = createFilterScratchBuffers();
    }

    let cancelled = false;
    let raf = 0;
    let stepTick = 0;
    let lastDraw = 0;

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      const drawLoop = (now: number) => {
        raf = requestAnimationFrame(drawLoop);
        if (now - lastDraw < 140) return;
        lastDraw = now;
        if (mirrorBuffersRef.current) {
          renderFilteredMedia(
            canvas,
            img,
            mirrorMode as CodeFilterMode,
            'fine',
            stepTick++,
            mirrorBuffersRef.current
          );
        }
      };
      raf = requestAnimationFrame(drawLoop);
    };
    img.src = activeMirror.src;

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      img.onload = null;
    };
  }, [act, activeMirror, mirrorMode]);

  // Gentle character reveal for the verbatim anniversary letter
  useEffect(() => {
    if (act !== 'screening') return;
    if (alreadyCleared) {
      setRevealCount(letterChars.length);
      return;
    }
    setRevealCount(0);
    const timer = window.setInterval(() => {
      setRevealCount((c) => {
        if (c >= letterChars.length) {
          window.clearInterval(timer);
          return letterChars.length;
        }
        return c + 3;
      });
    }, 32);
    return () => window.clearInterval(timer);
  }, [act, alreadyCleared, letterChars.length]);

  // Draw live Vintage Scalloped Keepsake Ticket preview in Screening Room
  useEffect(() => {
    if (act !== 'screening') return;
    const canvas = ticketCanvasRef.current;
    if (!canvas) return;
    renderKeepsakeTicketCanvas(canvas);
  }, [act]);

  const handleOpenScreening = () => {
    retroAudio.unlock();
    retroAudio.playFanfare10080();
    setAct('screening');
    onComplete();
  };

  const handleDownloadTicket = () => {
    retroAudio.unlock();
    retroAudio.playShutter();
    downloadKeepsakeTicket();
    setTicketSaved(true);
    window.setTimeout(() => setTicketSaved(false), 3000);
  };

  if (act === 'mirror') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(239,233,222,0.08)] pb-3">
          <div className="space-y-0.5">
            <p className="font-mono-tabular text-[12px] text-[#e07a3d]">
              Mirror Corner · {COUPLE.mirrorQuote}
            </p>
            <p className="text-[14px] text-[#aaa398]">
              แวะดูเวอร์ชันการ์ตูน Pixel Art หน้ากระจกแดงก่อนเปิดม่านเข้าสู่ Screen 01
            </p>
          </div>
          <div className="flex gap-1.5">
            {([
              { id: 'cartoon', label: 'Pixel Cartoon' },
              { id: 'ascii', label: 'ASCII' },
              { id: 'original', label: 'Original' },
            ] as const).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  retroAudio.playShutter();
                  setMirrorMode(m.id);
                }}
                className={`rounded-[6px] px-2.5 py-1.5 font-mono-tabular text-[12px] transition-colors ${
                  mirrorMode === m.id
                    ? 'bg-[#e07a3d] text-[#161513] font-medium'
                    : 'bg-[#262421] text-[#aaa398] hover:text-[#efe9de]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
          {/* Curved Red Mirror Frame */}
          <div className="md:col-span-6 flex justify-center">
            <div className="w-full max-w-[330px] rounded-t-[140px] rounded-b-[16px] border-[4px] border-[#a83428] bg-[#12110f] p-3">
              <div className="overflow-hidden rounded-t-[124px] rounded-b-[10px] border border-[rgba(239,233,222,0.1)] bg-[#12110f]">
                <canvas
                  ref={mirrorCanvasRef}
                  width={360}
                  height={440}
                  className="pixel-canvas block w-full h-auto"
                  aria-label={activeMirror.title}
                />
              </div>
              <p className="mt-2.5 text-center font-mono-tabular text-[12px] text-[#efe9de]">
                {COUPLE.mirrorQuote}
              </p>
            </div>
          </div>

          {/* Right: Shot Picker + Pixel Couple + Open Screen 01 CTA */}
          <div className="md:col-span-6 space-y-4">
            <div className="ui-raised flex items-center gap-4 rounded-[12px] p-4">
              <PixelSpriteBadge character="couple" mood="happy" scale={2} />
              <div className="space-y-1">
                <p className="text-[14px] font-medium text-[#efe9de]">{activeMirror.title}</p>
                <p className="text-[13px] text-[#aaa398]">{activeMirror.caption}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {MIRROR_MEMORIES.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    retroAudio.playUiClick();
                    setMirrorIdx(i);
                  }}
                  className={`rounded-[8px] border px-3 py-2 text-left text-[13px] transition-colors ${
                    i === mirrorIdx
                      ? 'border-[#e07a3d] bg-[#2a221c] text-[#efe9de]'
                      : 'border-[rgba(239,233,222,0.08)] bg-[#1c1a18] text-[#aaa398] hover:text-[#efe9de]'
                  }`}
                >
                  <span className="font-mono-tabular text-[11px] text-[#8a847a]">0{i + 1} · </span>
                  {m.group === 'candid' ? 'ลานจอดรถ' : `กระจก #${i + 1}`}
                </button>
              ))}
            </div>

            <div className="rounded-[12px] border border-[#e07a3d]/30 bg-[#221c18] p-4 space-y-3">
              <div className="space-y-1">
                <p className="font-mono-tabular text-[12px] text-[#e07a3d]">
                  Screen 01 · +{HOURS_PER_STATION.toLocaleString('en-US')} hrs
                </p>
                <p className="text-[14px] text-[#efe9de]">
                  {totalCompletedBefore >= 3
                    ? 'ครบ 3 ด่านแรกแล้ว พร้อมเปิดรอบฉายพิเศษ 10,080 ชั่วโมง'
                    : 'พร้อมเปิดม่านเข้าไปอ่านจดหมายรอบพิเศษและรับตั๋วที่ระลึกได้เลย'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenScreening}
                className="ui-btn-accent flex h-11 w-full items-center justify-center gap-2 px-4 text-[14px]"
              >
                <Film className="h-4 w-4" strokeWidth={1.5} />
                <span>เปิดม่านรอบฉาย 10,080 ชั่วโมง</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ACT 2: SCREEN 01 — 10,080 HOURS SECRET SCREENING ROOM
  return (
    <div className="animate-enter space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(239,233,222,0.08)] pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#e07a3d]" strokeWidth={1.5} />
          <span className="font-mono-tabular text-[13px] text-[#e07a3d]">
            Now showing · {TOTAL_HOURS.toLocaleString('en-US')} hours · {COUPLE.milestoneLabel}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            retroAudio.playUiClick();
            setAct('mirror');
          }}
          className="text-[13px] text-[#aaa398] underline-offset-4 hover:text-[#efe9de] hover:underline"
        >
          ย้อนกลับไปมุมกระจก
        </button>
      </div>

      {/* Main Feature: Animated 4-Pose Pixel Cinema Screen + Verbatim Letter */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5 space-y-2.5">
          <PixelPhotoboothVignette poseIndex="cycle" scale={4} />
          <div className="flex items-center justify-between px-1">
            <span className="font-mono-tabular text-[12px] text-[#8a847a]">
              Diary Cinema · Reel 01-04
            </span>
            <span className="font-mono-tabular text-[12px] text-[#aaa398]">
              {COUPLE.recipientName} &amp; Fox
            </span>
          </div>
        </div>

        {/* Verbatim Personal Anniversary Letter */}
        <div className="lg:col-span-7 ui-raised rounded-[12px] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[rgba(239,233,222,0.08)] pb-3">
            <div>
              <h3 className="text-[18px] font-medium text-[#efe9de]">{LOVE_LETTER.heading}</h3>
              <p className="text-[13px] text-[#8a847a]">{LOVE_LETTER.fromLabel}</p>
            </div>
            {!fullLetterVisible && (
              <button
                type="button"
                onClick={() => setRevealCount(letterChars.length)}
                className="text-[12px] text-[#e07a3d] hover:underline"
              >
                แสดงทั้งหมด
              </button>
            )}
          </div>

          <p className="min-h-[140px] text-[16px] leading-[1.85] text-[#efe9de]">
            {letterChars.slice(0, revealCount).join('')}
            {!fullLetterVisible && (
              <span className="ml-0.5 inline-block h-4 w-2 align-middle bg-[#e07a3d]" />
            )}
          </p>

          <div className="flex items-center justify-between border-t border-[rgba(239,233,222,0.08)] pt-3 text-[13px] text-[#aaa398]">
            <span>{LOVE_LETTER.signoff}</span>
            <div className="flex items-center gap-2">
              <PixelSpriteBadge character="kayam" scale={2} />
              <PixelSpriteBadge character="pungpui" scale={2} />
            </div>
          </div>
        </div>
      </div>

      {/* Downloadable Vintage Theater Keepsake Ticket (.png) */}
      <div className="ui-raised rounded-[12px] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[15px] font-medium text-[#efe9de]">ตั๋วที่ระลึก 10,080 ชั่วโมง</p>
            <p className="text-[13px] text-[#8a847a]">
              ตั๋วโรงหนังขอบหยักม่านแดง-กระดาษครีมพร้อมตัวการ์ตูนคู่เรา กดบันทึกเป็นไฟล์ .png ได้เลย
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadTicket}
              className="ui-btn-primary flex h-10 items-center gap-2 px-4 text-[14px]"
            >
              {ticketSaved ? (
                <>
                  <Check className="h-4 w-4 text-[#16a34a]" strokeWidth={1.5} />
                  <span>บันทึกไฟล์แล้ว</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" strokeWidth={1.5} />
                  <span>บันทึกตั๋ว (.png)</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="ui-btn-secondary h-10 px-4 text-[14px]"
            >
              กลับโถง
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-[10px] border border-[rgba(239,233,222,0.1)] bg-[#12110f] p-2 sm:p-3">
          <canvas
            ref={ticketCanvasRef}
            width={960}
            height={420}
            className="block w-full h-auto"
            aria-label="ตั๋วที่ระลึกครบรอบ 1 ปี 2 เดือน 10,080 ชั่วโมง สำหรับ My Bamee"
          />
        </div>
      </div>
    </div>
  );
}
