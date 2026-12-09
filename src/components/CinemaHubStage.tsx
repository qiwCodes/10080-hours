import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CornerDownLeft, Sparkles, Star } from 'lucide-react';
import { STATIONS, type StationId } from '../data/story';
import {
  HIDDEN_STARFISH,
  HUB_HEIGHT,
  HUB_WIDTH,
  PLUSHIE_PET_LINES,
  createInitialHubState,
  findNearestStation,
  hitTestHiddenStarfish,
  renderCinemaHub,
  stepHubSimulation,
  type HubState,
  type StarfishId,
} from '../engine/cinemaHub';
import { retroAudio } from '../engine/retroAudio';
import { PixelSpriteBadge } from './PixelSpriteBadge';

interface CinemaHubStageProps {
  completedStations: ReadonlySet<StationId>;
  collectedStarfish: ReadonlySet<StarfishId>;
  onOpenStation: (id: StationId) => void;
  onCollectStarfish: (id: StarfishId) => void;
  onOpenBonusFamily: () => void;
  paused: boolean;
}

export function CinemaHubStage({
  completedStations,
  collectedStarfish,
  onOpenStation,
  onCollectStarfish,
  onOpenBonusFamily,
  paused,
}: CinemaHubStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<HubState>(createInitialHubState());
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const touchDirRef = useRef<-1 | 0 | 1>(0);
  const completedRef = useRef(completedStations);
  const starfishRef = useRef(collectedStarfish);
  const pausedRef = useRef(paused);
  const onOpenRef = useRef(onOpenStation);
  const petIndexRef = useRef(0);
  const toastTimerRef = useRef<number | null>(null);

  completedRef.current = completedStations;
  starfishRef.current = collectedStarfish;
  pausedRef.current = paused;
  onOpenRef.current = onOpenStation;

  const [nearbyStationId, setNearbyStationId] = useState<StationId | null>('ticket');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 4800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const triggerInteract = useCallback(() => {
    retroAudio.unlock();
    const nearest = findNearestStation(stateRef.current.playerX);
    if (nearest) {
      retroAudio.playUiClick();
      onOpenRef.current(nearest);
    }
  }, []);

  // Keyboard controls (WASD / Arrow keys / E / Enter / Space)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        retroAudio.unlock();
        keysRef.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        retroAudio.unlock();
        keysRef.current.right = true;
      } else if (e.key === 'e' || e.key === 'E' || e.key === 'Enter' || e.key === ' ') {
        const nearest = findNearestStation(stateRef.current.playerX);
        if (nearest) {
          e.preventDefault();
          triggerInteract();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysRef.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysRef.current.right = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [triggerInteract]);

  // Main 60fps simulation & pixel canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();
    let lastNearby: StationId | null = 'ticket';

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (!pausedRef.current) {
        const keyDir: -1 | 0 | 1 =
          keysRef.current.left && !keysRef.current.right
            ? -1
            : keysRef.current.right && !keysRef.current.left
              ? 1
              : touchDirRef.current;

        stepHubSimulation(stateRef.current, {
          moveDir: keyDir,
          dt,
          onStep: () => retroAudio.playStep(),
          onArriveStation: (id) => {
            retroAudio.playUiClick();
            onOpenRef.current(id);
          },
        });

        const nearest = findNearestStation(stateRef.current.playerX);
        if (nearest !== lastNearby) {
          lastNearby = nearest;
          setNearbyStationId(nearest);
        }
      }

      renderCinemaHub(ctx, stateRef.current, completedRef.current, starfishRef.current);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    retroAudio.unlock();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nativeX = ((e.clientX - rect.left) / rect.width) * HUB_WIDTH;
    const nativeY = ((e.clientY - rect.top) / rect.height) * HUB_HEIGHT;

    // 1. Check Hidden Golden Starfish collectibles first!
    const hitStar = hitTestHiddenStarfish(nativeX, nativeY, starfishRef.current);
    if (hitStar) {
      retroAudio.playCatch(true);
      onCollectStarfish(hitStar.id);
      const nextCount = starfishRef.current.size + 1;
      showToast(
        nextCount >= HIDDEN_STARFISH.length
          ? `${hitStar.clue} · ครบ 3 ดวงแล้ว ปลดล็อกฉากโบนัสครอบครัว 4 ตัว`
          : `${hitStar.clue} (${nextCount}/${HIDDEN_STARFISH.length})`
      );
      return;
    }

    // 2. Petting กะหย่ำ (green triceratops) & พุงพุ้ย (grey seal w/ starfish) on Snack Bar shelf!
    if (nativeX >= 154 && nativeX <= 194 && nativeY >= 102 && nativeY <= 132) {
      retroAudio.playCorrect();
      stateRef.current.petBounceTimer = 1.6;
      const line = PLUSHIE_PET_LINES[petIndexRef.current % PLUSHIE_PET_LINES.length];
      petIndexRef.current += 1;
      showToast(line);
      return;
    }

    // 3. Check if user tapped directly on a station column
    const clickedStation = STATIONS.find(
      (s) => Math.abs(nativeX - s.hubX) < 34 && nativeY >= 64 && nativeY <= 185
    );
    if (clickedStation) {
      if (Math.abs(stateRef.current.playerX - clickedStation.hubX) < 28) {
        retroAudio.playUiClick();
        onOpenStation(clickedStation.id);
      } else {
        stateRef.current.targetX = clickedStation.hubX;
        stateRef.current.pendingStation = clickedStation.id;
      }
      return;
    }

    // 4. Otherwise walk smoothly to tapped x position
    stateRef.current.targetX = Math.max(36, Math.min(444, nativeX));
    stateRef.current.pendingStation = null;
  };

  const nearbyStation = STATIONS.find((s) => s.id === nearbyStationId) ?? null;
  const allStarfishFound = collectedStarfish.size >= HIDDEN_STARFISH.length;

  return (
    <section className="ui-surface rounded-[16px] p-3 sm:p-4">
      {/* Main Pixel Cinema Viewport */}
      <div className="relative overflow-hidden rounded-[10px] border border-[rgba(239,233,222,0.1)] bg-[#12110f]">
        <canvas
          ref={canvasRef}
          width={HUB_WIDTH}
          height={HUB_HEIGHT}
          onPointerDown={handleCanvasPointerDown}
          className="pixel-canvas block w-full h-auto cursor-pointer touch-pan-y select-none"
          aria-label="ฉากโรงหนัง Pixel Art สำหรับเดินเล่น ลูบหัวกะหย่ำกับพุงพุ้ย หาปลาดาวลับ 3 ดวง และคลิกเข้าด่านทั้ง 4 ด่าน"
        />

        {toastMsg && (
          <div className="animate-enter absolute bottom-3 left-3 right-3 sm:left-4 sm:right-auto sm:max-w-lg rounded-[10px] border border-[#e07a3d]/45 bg-[#161513]/95 px-3.5 py-2.5 text-[13px] leading-[1.45] text-[#efe9de]">
            <div className="flex items-center gap-3">
              <div className="flex items-end gap-1.5 shrink-0">
                <PixelSpriteBadge character="kayam" scale={2} />
                <PixelSpriteBadge character="pungpui" scale={2} />
              </div>
              <div className="flex items-start gap-1.5">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#e07a3d]" strokeWidth={1.5} />
                <span>{toastMsg}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quiet Control, Starfish Hunt Counter & Contextual Hint Strip */}
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#e07a3d]" />
            <p className="truncate text-[14px] font-medium text-[#efe9de]">
              {nearbyStation ? `${nearbyStation.code} · ${nearbyStation.title}` : 'โถงโรงหนัง Diary Cinema'}
            </p>
            <span className="text-[#8a847a]">·</span>
            {allStarfishFound ? (
              <button
                type="button"
                onClick={() => {
                  retroAudio.playUiClick();
                  onOpenBonusFamily();
                }}
                className="inline-flex items-center gap-1 rounded-[6px] border border-[#e07a3d]/45 bg-[#2a221c] px-2 py-0.5 font-mono-tabular text-[12px] text-[#e07a3d] hover:bg-[#332820]"
              >
                <Star className="h-3 w-3" strokeWidth={1.5} />
                <span>ฉากโบนัส 4 ตัว (3/3)</span>
              </button>
            ) : (
              <span
                className="inline-flex items-center gap-1 font-mono-tabular text-[12px] text-[#8a847a]"
                title="คลิกหาปลาดาวลับ 3 ดวงที่ซ่อนอยู่ในฉากโรงหนัง และแตะลูบหัวน้องกะหย่ำกับพุงพุ้ยบนซุ้มได้"
              >
                <Star className="h-3 w-3 text-[#f5d88a]" strokeWidth={1.5} />
                <span>
                  ปลาดาวลับ {collectedStarfish.size}/{HIDDEN_STARFISH.length}
                </span>
              </span>
            )}
          </div>
          <p className="text-[13px] text-[#aaa398]">
            {nearbyStation
              ? nearbyStation.foxHint
              : 'แตะตรงไหนในโรงหนังเพื่อเดิน แตะน้องกะหย่ำ/พุงพุ้ยบนซุ้มเพื่อลูบหัว และหาปลาดาวลับ 3 ดวง'}
          </p>
        </div>

        {/* Tactile Walk & Enter Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onPointerDown={() => {
                retroAudio.unlock();
                touchDirRef.current = -1;
              }}
              onPointerUp={() => (touchDirRef.current = 0)}
              onPointerLeave={() => (touchDirRef.current = 0)}
              onPointerCancel={() => (touchDirRef.current = 0)}
              className="ui-btn-secondary flex h-10 w-10 items-center justify-center"
              aria-label="เดินไปทางซ้าย"
            >
              <ChevronLeft className="h-4 w-4 text-[#efe9de]" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onPointerDown={() => {
                retroAudio.unlock();
                touchDirRef.current = 1;
              }}
              onPointerUp={() => (touchDirRef.current = 0)}
              onPointerLeave={() => (touchDirRef.current = 0)}
              onPointerCancel={() => (touchDirRef.current = 0)}
              className="ui-btn-secondary flex h-10 w-10 items-center justify-center"
              aria-label="เดินไปทางขวา"
            >
              <ChevronRight className="h-4 w-4 text-[#efe9de]" strokeWidth={1.5} />
            </button>
          </div>

          <button
            type="button"
            disabled={!nearbyStation}
            onClick={triggerInteract}
            className="ui-btn-accent flex h-10 items-center gap-2 px-4 text-[14px] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CornerDownLeft className="h-4 w-4" strokeWidth={1.5} />
            <span>{nearbyStation ? 'เข้าด่านนี้' : 'เดินไปที่ป้าย'}</span>
          </button>

          <div className="hidden lg:flex items-center gap-1.5 pl-2 text-[12px] text-[#8a847a]">
            <kbd className="ui-keycap">A</kbd>
            <kbd className="ui-keycap">D</kbd>
            <kbd className="ui-keycap">E</kbd>
          </div>
        </div>
      </div>
    </section>
  );
}
