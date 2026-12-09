import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Film,
  Music,
  Popcorn,
  RotateCcw,
  Ticket,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  COUPLE,
  STATIONS,
  TOTAL_HOURS,
  calculateUnlockedHours,
  type StationId,
} from './data/story';
import { HIDDEN_STARFISH, type StarfishId } from './engine/cinemaHub';
import { retroAudio } from './engine/retroAudio';
import { BonusFamilyModal } from './components/BonusFamilyModal';
import { CinemaHubStage } from './components/CinemaHubStage';
import { CinemaIntroCurtain } from './components/CinemaIntroCurtain';
import { StationMirrorScreening } from './components/StationMirrorScreening';
import { StationPhotoboothLab } from './components/StationPhotoboothLab';
import { StationPopcornArcade } from './components/StationPopcornArcade';
import { StationTicketQuiz } from './components/StationTicketQuiz';

const STORAGE_KEY = 'diary-cinema-10080-completed-v1';
const STARFISH_STORAGE_KEY = 'diary-cinema-10080-starfish-v1';
const INTRO_SEEN_KEY = 'diary-cinema-10080-intro-seen';

function loadSavedStarfish(): StarfishId[] {
  try {
    const raw = localStorage.getItem(STARFISH_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set<string>(HIDDEN_STARFISH.map((s) => s.id));
    return parsed.filter((id): id is StarfishId => typeof id === 'string' && valid.has(id));
  } catch {
    return [];
  }
}

function hasSeenIntro(): boolean {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function loadSavedStations(): StationId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set<string>(STATIONS.map((s) => s.id));
    return parsed.filter((id): id is StationId => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

export function App() {
  const [showIntro, setShowIntro] = useState(() => !hasSeenIntro());
  const [completedList, setCompletedList] = useState<StationId[]>(() => loadSavedStations());
  const [starfishList, setStarfishList] = useState<StarfishId[]>(() => loadSavedStarfish());
  const [showBonusFamily, setShowBonusFamily] = useState(false);
  const [activeStation, setActiveStation] = useState<StationId | null>(null);
  const [muted, setMuted] = useState(false);
  const [bgmOn, setBgmOn] = useState(false);
  const [displayHours, setDisplayHours] = useState(() => calculateUnlockedHours(loadSavedStations()));
  const displayHoursRef = useRef(displayHours);
  displayHoursRef.current = displayHours;

  const completedSet = useMemo(() => new Set<StationId>(completedList), [completedList]);
  const starfishSet = useMemo(() => new Set<StarfishId>(starfishList), [starfishList]);
  const unlockedHours = useMemo(() => calculateUnlockedHours(completedList), [completedList]);
  const allCleared = completedSet.size === STATIONS.length;

  // Persist progress & hidden starfish cleanly in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedList));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }, [completedList]);

  useEffect(() => {
    try {
      localStorage.setItem(STARFISH_STORAGE_KEY, JSON.stringify(starfishList));
    } catch {
      // Ignore storage failures
    }
  }, [starfishList]);

  // Smoothly tween the 10,080 hours tabular counter whenever a station clears
  useEffect(() => {
    const start = displayHoursRef.current;
    if (start === unlockedHours) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setDisplayHours(unlockedHours);
      return;
    }

    const diff = unlockedHours - start;
    const duration = 520;
    const t0 = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayHours(Math.round(start + diff * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [unlockedHours]);

  // Esc closes station dialog
  useEffect(() => {
    if (!activeStation) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        retroAudio.playUiClick();
        setActiveStation(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStation]);

  const markStationCompleted = useCallback((id: StationId) => {
    setCompletedList((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const handleOpenStation = useCallback((id: StationId) => {
    retroAudio.unlock();
    setActiveStation(id);
  }, []);

  const handleToggleMute = () => {
    const nextMuted = retroAudio.toggleMute();
    setMuted(nextMuted);
    if (nextMuted) setBgmOn(false);
  };

  const handleToggleBgm = () => {
    retroAudio.unlock();
    if (muted) {
      retroAudio.setMuted(false);
      setMuted(false);
    }
    const playing = retroAudio.toggleBgm();
    setBgmOn(playing);
  };

  const handleEnterFromIntro = useCallback((withAudio: boolean) => {
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // ignore
    }
    setMuted(!withAudio);
    setBgmOn(withAudio);
    setShowIntro(false);
  }, []);

  const handleCollectStarfish = useCallback((id: StarfishId) => {
    setStarfishList((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      if (next.length >= HIDDEN_STARFISH.length) {
        window.setTimeout(() => {
          retroAudio.playFanfare10080();
          setShowBonusFamily(true);
        }, 420);
      }
      return next;
    });
  }, []);

  const handleReset = () => {
    retroAudio.playUiClick();
    setCompletedList([]);
    setStarfishList([]);
    setShowBonusFamily(false);
    setActiveStation(null);
    try {
      sessionStorage.removeItem(INTRO_SEEN_KEY);
    } catch {
      // ignore
    }
    setShowIntro(true);
  };

  const nextRecommendedStation =
    STATIONS.find((s) => !completedSet.has(s.id)) ?? STATIONS[STATIONS.length - 1];

  const activeStationMeta = STATIONS.find((s) => s.id === activeStation) ?? null;

  const getStationIcon = (id: StationId) => {
    if (id === 'ticket') return <Ticket className="h-4 w-4" strokeWidth={1.5} />;
    if (id === 'arcade') return <Popcorn className="h-4 w-4" strokeWidth={1.5} />;
    if (id === 'photobooth') return <Camera className="h-4 w-4" strokeWidth={1.5} />;
    return <Film className="h-4 w-4" strokeWidth={1.5} />;
  };

  return (
    <div className="min-h-screen bg-[#161513] text-[#efe9de] flex flex-col">
      {/* Top Cinema Rail — 56px, quiet unslop chrome */}
      <header className="sticky top-0 z-30 h-14 border-b border-[rgba(239,233,222,0.08)] bg-[#12110f]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Flat Wordmark + 35mm Sprocket Glyph (Zero gradients, zero emojis) */}
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="grid h-6 w-6 shrink-0 grid-cols-2 gap-[2px] rounded-[4px] border border-[rgba(239,233,222,0.16)] bg-[#1c1a18] p-[4px]"
              aria-hidden="true"
            >
              <span className="rounded-[1px] bg-[#e07a3d]" />
              <span className="rounded-[1px] bg-[#efe9de]/70" />
              <span className="rounded-[1px] bg-[#efe9de]/70" />
              <span className="rounded-[1px] bg-[#efe9de]/30" />
            </span>
            <span className="truncate text-[16px] font-medium tracking-[-0.01em] text-[#efe9de]">
              10,080 ชั่วโมง
            </span>
            <span className="hidden md:inline text-[13px] text-[#8a847a]">
              · {COUPLE.milestoneLabel} · {COUPLE.recipientName}
            </span>
          </div>

          {/* Right: Signature 35mm Reel Progress + Tabular Counter + Audio Controls */}
          <div className="flex items-center gap-3">
            {/* 4-segment film sprocket strip */}
            <div className="hidden sm:flex items-center gap-1" aria-label="ความคืบหน้า 4 ด่าน">
              {STATIONS.map((s) => {
                const done = completedSet.has(s.id);
                return (
                  <span
                    key={s.id}
                    className={`h-2 w-5 rounded-[2px] border transition-colors duration-200 ${
                      done
                        ? 'border-[#e07a3d] bg-[#e07a3d]'
                        : 'border-[rgba(239,233,222,0.14)] bg-[#1c1a18]'
                    }`}
                  />
                );
              })}
            </div>

            <div className="font-mono-tabular text-[13px] text-[#efe9de]">
              <span className={allCleared ? 'text-[#e07a3d]' : ''}>
                {displayHours.toLocaleString('en-US')}
              </span>
              <span className="text-[#8a847a]"> / {TOTAL_HOURS.toLocaleString('en-US')} hrs</span>
            </div>

            <div className="h-4 w-[1px] bg-[rgba(239,233,222,0.1)]" />

            <button
              type="button"
              onClick={handleToggleBgm}
              className={`flex h-8 w-8 items-center justify-center rounded-[6px] border transition-colors ${
                bgmOn
                  ? 'border-[#e07a3d]/50 bg-[#2a221c] text-[#e07a3d]'
                  : 'border-[rgba(239,233,222,0.08)] bg-[#1c1a18] text-[#8a847a] hover:text-[#efe9de]'
              }`}
              title={bgmOn ? 'ปิดเพลง 8-bit' : 'เปิดเพลง 8-bit เบาๆ'}
              aria-label={bgmOn ? 'ปิดเพลง 8-bit' : 'เปิดเพลง 8-bit เบาๆ'}
            >
              <Music className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[rgba(239,233,222,0.08)] bg-[#1c1a18] text-[#aaa398] transition-colors hover:text-[#efe9de]"
              title={muted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงทั้งหมด'}
              aria-label={muted ? 'เปิดเสียงเอฟเฟกต์' : 'ปิดเสียงทั้งหมด'}
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[#8a847a]" strokeWidth={1.5} />
              ) : (
                <Volume2 className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            {completedList.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[rgba(239,233,222,0.08)] bg-[#1c1a18] text-[#8a847a] transition-colors hover:text-[#efe9de]"
                title="เริ่มเล่นใหม่"
                aria-label="เริ่มเล่นใหม่"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-[1160px] flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* Compact Asymmetric Header Row (Unslop Layout — Left Context, Right Readout) */}
        <section className="animate-enter flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <p className="font-mono-tabular text-[12px] text-[#8a847a]">
              Diary Cinema · ครบรอบ {COUPLE.milestoneLabel} · {COUPLE.senderCall} &amp; {COUPLE.recipientCall}
            </p>
            <h1 className="text-[28px] sm:text-[36px] font-medium leading-[1.15] tracking-[-0.02em] text-[#efe9de]">
              10,080 ชั่วโมงกับอ้วน
            </h1>
            <p className="text-[14px] sm:text-[15px] leading-[1.5] text-[#aaa398]">
              เดินเล่นในโรงหนัง Pixel Art เก็บครบทั้ง 4 ด่านเพื่อแปลงฟิล์มความทรงจำและเปิดรอบฉายลับสำหรับ {COUPLE.recipientName}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenStation(nextRecommendedStation.id)}
              className="ui-btn-primary h-10 px-4 text-[14px]"
            >
              {allCleared
                ? 'เปิดรอบฉาย 10,080 ชั่วโมง'
                : `เริ่มด่าน ${nextRecommendedStation.code} · ${nextRecommendedStation.title}`}
            </button>
            <button
              type="button"
              onClick={() => handleOpenStation('photobooth')}
              className="ui-btn-secondary h-10 px-4 text-[14px]"
            >
              ดูฟิล์ม ASCII / Pixel
            </button>
          </div>
        </section>

        {/* Primary Hero Visual Moment: Playable 2D Pixel Art Cinema Hub */}
        <CinemaHubStage
          completedStations={completedSet}
          collectedStarfish={starfishSet}
          onOpenStation={handleOpenStation}
          onCollectStarfish={handleCollectStarfish}
          onOpenBonusFamily={() => setShowBonusFamily(true)}
          paused={activeStation !== null || showIntro || showBonusFamily}
        />

        {/* 4-Station Cinema Reel Strip (Strict 4px grid, aligned columns, quiet chrome) */}
        <section aria-label="ด่านทั้งหมด 4 ด่าน" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-medium text-[#aaa398]">
              เส้นทางสะสม 10,080 ชั่วโมง
            </h2>
            <span className="font-mono-tabular text-[12px] text-[#8a847a]">
              {completedSet.size} / {STATIONS.length} ด่านที่เคลียร์แล้ว
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STATIONS.map((station) => {
              const done = completedSet.has(station.id);
              const isNext = !done && nextRecommendedStation.id === station.id;

              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => handleOpenStation(station.id)}
                  className={`group flex flex-col justify-between rounded-[12px] border p-4 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.99] ${
                    isNext
                      ? 'border-[#e07a3d]/55 bg-[#201b18] hover:bg-[#26201c]'
                      : 'border-[rgba(239,233,222,0.08)] bg-[#1c1a18] hover:border-[rgba(239,233,222,0.16)] hover:bg-[#221f1c]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#aaa398]">
                        <span className={done ? 'text-[#4cc38a]' : isNext ? 'text-[#e07a3d]' : 'text-[#8a847a]'}>
                          {getStationIcon(station.id)}
                        </span>
                        <span className="font-mono-tabular text-[12px] text-[#8a847a]">
                          {station.code}
                        </span>
                      </div>
                      {done ? (
                        <span className="flex items-center gap-1 font-mono-tabular text-[11px] text-[#4cc38a]">
                          <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                          <span>+{station.hoursReward.toLocaleString('en-US')}</span>
                        </span>
                      ) : (
                        <span className="font-mono-tabular text-[11px] text-[#8a847a]">
                          +{station.hoursReward.toLocaleString('en-US')} hrs
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="text-[15px] font-medium text-[#efe9de]">{station.title}</p>
                      <p className="text-[13px] leading-[1.45] text-[#8a847a]">
                        {station.subtitle}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[rgba(239,233,222,0.06)] py-4">
        <div className="mx-auto flex max-w-[1160px] flex-col gap-1 px-4 text-[12px] text-[#8a847a] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            10,080 ชั่วโมง · Diary Cinema Pixel Art สำหรับ {COUPLE.recipientName}
          </span>
          <span className="font-mono-tabular">
            Hand-coded Pixel Sprites &amp; Canvas Filters · UI craft guided by unslop (@heydamir)
          </span>
        </div>
      </footer>

      {/* First-Visit 35mm Film Countdown Intro Curtain */}
      {showIntro && <CinemaIntroCurtain onEnter={handleEnterFromIntro} />}

      {/* Unlockable Bonus Family Portrait Modal (All 3 Hidden Starfish Found) */}
      {showBonusFamily && <BonusFamilyModal onClose={() => setShowBonusFamily(false)} />}

      {/* Active Station Modal Sheet */}
      {activeStation && activeStationMeta && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0c0b0a]/82 p-3 sm:p-6 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="station-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              retroAudio.playUiClick();
              setActiveStation(null);
            }
          }}
        >
          <div className="animate-enter flex max-h-[92vh] w-full max-w-[920px] flex-col overflow-hidden rounded-[16px] border border-[rgba(239,233,222,0.12)] bg-[#1c1a18]">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[rgba(239,233,222,0.08)] bg-[#161513] px-5 py-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono-tabular text-[12px] text-[#e07a3d]">
                  {activeStationMeta.code}
                </span>
                <h2
                  id="station-modal-title"
                  className="truncate text-[16px] font-medium text-[#efe9de]"
                >
                  {activeStationMeta.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  retroAudio.playUiClick();
                  setActiveStation(null);
                }}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-[rgba(239,233,222,0.08)] bg-[#262421] text-[#aaa398] transition-colors hover:text-[#efe9de]"
                aria-label="ปิดหน้าต่างด่าน"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="overflow-y-auto p-4 sm:p-6">
              {activeStation === 'ticket' && (
                <StationTicketQuiz
                  alreadyCleared={completedSet.has('ticket')}
                  onComplete={() => markStationCompleted('ticket')}
                  onClose={() => setActiveStation(null)}
                />
              )}

              {activeStation === 'arcade' && (
                <StationPopcornArcade
                  alreadyCleared={completedSet.has('arcade')}
                  onComplete={() => markStationCompleted('arcade')}
                  onClose={() => setActiveStation(null)}
                />
              )}

              {activeStation === 'photobooth' && (
                <StationPhotoboothLab
                  alreadyCleared={completedSet.has('photobooth')}
                  onComplete={() => markStationCompleted('photobooth')}
                  onClose={() => setActiveStation(null)}
                />
              )}

              {activeStation === 'screening' && (
                <StationMirrorScreening
                  alreadyCleared={completedSet.has('screening')}
                  totalCompletedBefore={completedSet.size}
                  onComplete={() => markStationCompleted('screening')}
                  onClose={() => setActiveStation(null)}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
