import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { ARCADE_TARGET_SCORE, HOURS_PER_STATION } from '../data/story';
import {
  ARCADE_H,
  ARCADE_W,
  createInitialArcadeState,
  renderArcade,
  stepArcade,
  type ArcadeState,
} from '../engine/arcadeEngine';
import { retroAudio } from '../engine/retroAudio';

interface StationPopcornArcadeProps {
  alreadyCleared: boolean;
  onComplete: () => void;
  onClose: () => void;
}

export function StationPopcornArcade({
  alreadyCleared,
  onComplete,
  onClose,
}: StationPopcornArcadeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<ArcadeState>(createInitialArcadeState());
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const touchDirRef = useRef<-1 | 0 | 1>(0);
  const pointerXRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);

  const resetGame = useCallback(() => {
    retroAudio.playUiClick();
    stateRef.current = createInitialArcadeState();
    setScore(0);
    setWon(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = true;
        pointerXRef.current = null;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = true;
        pointerXRef.current = null;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = (now - last) / 1000;
      last = now;

      const moveDir: -1 | 0 | 1 =
        keysRef.current.left && !keysRef.current.right
          ? -1
          : keysRef.current.right && !keysRef.current.left
            ? 1
            : touchDirRef.current;

      stepArcade(stateRef.current, {
        moveDir,
        pointerX: pointerXRef.current,
        dt,
        reducedMotion,
        onCatch: (kind, newScore) => {
          retroAudio.playCatch(kind === 'pizza');
          setScore(newScore);
        },
        onBonk: () => {
          retroAudio.playBonk();
          setScore(stateRef.current.score);
        },
        onWin: () => {
          retroAudio.playStationClear();
          setWon(true);
          onCompleteRef.current();
        },
      });

      renderArcade(ctx, stateRef.current, reducedMotion);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const updatePointerFromEvent = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerXRef.current = ((e.clientX - rect.left) / rect.width) * ARCADE_W;
  };

  return (
    <div className="space-y-4">
      {/* Top Score & Legend Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(239,233,222,0.08)] pb-3">
        <div className="flex flex-wrap items-center gap-4 text-[13px] text-[#aaa398]">
          <span>
            ป๊อปคอร์น <span className="font-mono-tabular text-[#f5d88a]">+1</span>
          </span>
          <span>
            พิซซ่า <span className="font-mono-tabular text-[#e07a3d]">+2</span>
          </span>
          <span>
            ฟิล์มไหม้ <span className="font-mono-tabular text-[#e5484d]">-1</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {alreadyCleared && (
            <span className="font-mono-tabular text-[12px] text-[#4cc38a]">เคลียร์แล้ว</span>
          )}
          <span className="font-mono-tabular text-[14px] font-medium text-[#efe9de]">
            {String(score).padStart(2, '0')} / {ARCADE_TARGET_SCORE} เดือน
          </span>
        </div>
      </div>

      {/* Playable Arcade Canvas (sized so full game + controls fit in desktop modal with zero scroll) */}
      <div className="relative mx-auto max-w-[640px] overflow-hidden rounded-[12px] border border-[rgba(239,233,222,0.1)] bg-[#12110f]">
        <canvas
          ref={canvasRef}
          width={ARCADE_W}
          height={ARCADE_H}
          onPointerDown={(e) => {
            retroAudio.unlock();
            e.currentTarget.setPointerCapture(e.pointerId);
            updatePointerFromEvent(e);
          }}
          onPointerMove={(e) => {
            if (e.buttons > 0 || e.pointerType === 'touch') {
              updatePointerFromEvent(e);
            }
          }}
          onPointerUp={() => {
            pointerXRef.current = null;
          }}
          className="pixel-canvas block w-full h-auto touch-none select-none cursor-ew-resize"
          aria-label="มินิเกมรับป๊อปคอร์นและพิซซ่าให้ครบ 14 คะแนน"
        />

        {won && (
          <div className="animate-enter absolute inset-0 flex flex-col items-center justify-center bg-[#161513]/88 p-6 text-center">
            <p className="font-mono-tabular text-[13px] text-[#e07a3d]">
              +{HOURS_PER_STATION.toLocaleString('en-US')} hrs · ครบ 14 เดือน
            </p>
            <h3 className="mt-1 text-[22px] font-medium text-[#efe9de]">
              ป๊อปคอร์นกับพิซซ่าพร้อมเข้าโรงแล้วอ้วน
            </h3>
            <p className="mt-2 max-w-sm text-[14px] text-[#aaa398]">
              เก็บครบ 14 ชิ้นแทน 1 ปี 2 เดือนเรียบร้อย เดินต่อไปตู้ Diary Photobooth ได้เลย
            </p>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={resetGame}
                className="ui-btn-secondary flex h-10 items-center gap-2 px-4 text-[14px]"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
                <span>เล่นอีกรอบ</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="ui-btn-primary h-10 px-5 text-[14px]"
              >
                กลับโถงโรงหนัง
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar (drag on canvas, arrows, or touch buttons) */}
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] text-[#8a847a]">
          ลากนิ้วหรือเมาส์บนจอ หรือใช้ปุ่มซ้ายขวาเพื่อบังคับถังป๊อปคอร์น
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onPointerDown={() => {
              retroAudio.unlock();
              touchDirRef.current = -1;
            }}
            onPointerUp={() => (touchDirRef.current = 0)}
            onPointerLeave={() => (touchDirRef.current = 0)}
            className="ui-btn-secondary flex h-10 w-12 items-center justify-center"
            aria-label="เลื่อนซ้าย"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onPointerDown={() => {
              retroAudio.unlock();
              touchDirRef.current = 1;
            }}
            onPointerUp={() => (touchDirRef.current = 0)}
            onPointerLeave={() => (touchDirRef.current = 0)}
            className="ui-btn-secondary flex h-10 w-12 items-center justify-center"
            aria-label="เลื่อนขวา"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
