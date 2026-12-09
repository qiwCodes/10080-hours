import { useEffect, useRef, useState } from 'react';
import { Camera, Check, Copy, Film, Image as ImageIcon, Pause, Play } from 'lucide-react';
import { HOURS_PER_STATION, MEDIA_MEMORIES, type MediaMemory } from '../data/story';
import {
  createFilterScratchBuffers,
  generateAsciiTextSnapshot,
  renderFilteredMedia,
  type CodeFilterMode,
  type FilterScratchBuffers,
  type PixelDensity,
} from '../engine/codeFilters';
import { renderPixelCartoonMemory } from '../engine/pixelCartoonScenes';
import { retroAudio } from '../engine/retroAudio';
import { CustomPhotoboothMaker } from './CustomPhotoboothMaker';

interface StationPhotoboothLabProps {
  alreadyCleared: boolean;
  onComplete: () => void;
  onClose: () => void;
}

type LabViewMode = 'cartoon' | 'ascii' | 'dither' | 'original';

const FILTER_OPTIONS: readonly { id: LabViewMode; label: string; desc: string }[] = [
  { id: 'cartoon', label: 'Pixel Cartoon', desc: 'แปลงรูปและวิดีโอเป็นตัวการ์ตูน Pixel Art ขยับได้ (โค้ดมือทุกฉาก)' },
  { id: 'ascii', label: '10,080 ASCII', desc: 'วาดภาพจริงสดๆ จากตัวเลข 1 0 0 8 0' },
  { id: 'dither', label: 'Bayer Dither', desc: 'ฟิล์มพิมพ์จุด 4x4 สไตล์เรโทร' },
  { id: 'original', label: 'Original Film', desc: 'ภาพและวิดีโอต้นฉบับเต็มสี' },
];

const DENSITY_OPTIONS: readonly { id: PixelDensity; label: string }[] = [
  { id: 'fine', label: 'ละเอียด' },
  { id: 'retro', label: 'เรโทร' },
  { id: 'chunky', label: 'หยาบ' },
];

export function StationPhotoboothLab({
  alreadyCleared,
  onComplete,
  onClose,
}: StationPhotoboothLabProps) {
  const [labTab, setLabTab] = useState<'memories' | 'maker'>('memories');
  const [selected, setSelected] = useState<MediaMemory>(MEDIA_MEMORIES[0]);
  const [mode, setMode] = useState<LabViewMode>('cartoon');
  const [density, setDensity] = useState<PixelDensity>('fine');
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [mediaReady, setMediaReady] = useState(false);
  const [triedModes, setTriedModes] = useState<ReadonlySet<LabViewMode>>(
    () => new Set<LabViewMode>(['cartoon'])
  );
  const [justUnlocked, setJustUnlocked] = useState(false);
  const [asciiCopied, setAsciiCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sideCartoonRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const buffersRef = useRef<FilterScratchBuffers | null>(null);
  const clearedTriggeredRef = useRef(alreadyCleared);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Trigger station clear once the user tries 3 modes
  useEffect(() => {
    if (!clearedTriggeredRef.current && triedModes.size >= 3) {
      clearedTriggeredRef.current = true;
      setJustUnlocked(true);
      retroAudio.playStationClear();
      onCompleteRef.current();
    }
  }, [triedModes]);

  // Load selected image or video cleanly (always loaded in background so ASCII/Original/Copy work immediately)
  useEffect(() => {
    setMediaReady(false);
    imageRef.current = null;

    if (selected.type === 'image') {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        imageRef.current = img;
        setMediaReady(true);
      };
      img.src = selected.src;
      return () => {
        img.onload = null;
      };
    }

    const video = videoRef.current;
    if (!video) return;
    setVideoPlaying(true);
    video.src = selected.src;
    video.load();

    const onCanPlay = () => {
      setMediaReady(true);
      video.play().catch(() => {
        setVideoPlaying(false);
      });
    };

    video.addEventListener('loadeddata', onCanPlay);
    video.addEventListener('canplay', onCanPlay);
    return () => {
      video.removeEventListener('loadeddata', onCanPlay);
      video.removeEventListener('canplay', onCanPlay);
      video.pause();
    };
  }, [selected]);

  // Main Projector Canvas Render Loop (Pixel Cartoon animation OR real-time ASCII/Dither/Original!)
  useEffect(() => {
    if (labTab !== 'memories') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!buffersRef.current) {
      buffersRef.current = createFilterScratchBuffers();
    }

    if (mode !== 'cartoon') {
      ctx.fillStyle = '#12110f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    let raf = 0;
    let lastDraw = 0;
    let stepTick = 0;
    let visible = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const targetFps =
      mode === 'cartoon'
        ? 12
        : selected.type === 'video'
          ? mode === 'ascii'
            ? 12
            : 20
          : mode === 'ascii'
            ? 8
            : 6;
    const minInterval = 1000 / targetFps;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || now - lastDraw < minInterval) return;

      if (mode === 'cartoon') {
        renderPixelCartoonMemory(ctx, selected.id, stepTick++, canvas.width, canvas.height);
        lastDraw = now;
        return;
      }

      const source = selected.type === 'video' ? videoRef.current : imageRef.current;
      if (!source || !buffersRef.current) return;

      const drew = renderFilteredMedia(
        canvas,
        source,
        mode as CodeFilterMode,
        density,
        stepTick,
        buffersRef.current
      );
      if (drew) {
        lastDraw = now;
        stepTick++;
      }
    };

    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [selected, mode, density, labTab]);

  // Side Comparison Mini Canvas (when viewing ASCII/Dither/Original, shows the animated Pixel Cartoon right beside it!)
  useEffect(() => {
    if (labTab !== 'memories' || mode === 'cartoon') return;
    const canvas = sideCartoonRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = 0;
    let tick = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 95) return;
      last = now;
      renderPixelCartoonMemory(ctx, selected.id, tick++, canvas.width, canvas.height);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [selected, mode, labTab]);

  const handleModeChange = (nextMode: LabViewMode) => {
    retroAudio.unlock();
    retroAudio.playShutter();
    setMode(nextMode);
    setTriedModes((prev) => {
      const next = new Set(prev);
      next.add(nextMode);
      return next;
    });
  };

  const handleSelectMedia = (item: MediaMemory) => {
    retroAudio.unlock();
    retroAudio.playUiClick();
    setSelected(item);
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    retroAudio.unlock();
    retroAudio.playUiClick();
    if (video.paused) {
      video.play().then(() => setVideoPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setVideoPlaying(false);
    }
  };

  const handleCopyAscii = async () => {
    const source = selected.type === 'video' ? videoRef.current : imageRef.current;
    if (!source) return;
    retroAudio.unlock();
    const asciiText = generateAsciiTextSnapshot(source, 52);
    if (!asciiText) return;
    try {
      await navigator.clipboard.writeText(asciiText);
      retroAudio.playShutter();
      setAsciiCopied(true);
      window.setTimeout(() => setAsciiCopied(false), 2400);
    } catch {
      // Clipboard unavailable in insecure context
    }
  };

  const activeFilterMeta = FILTER_OPTIONS.find((f) => f.id === mode)!;

  return (
    <div className="space-y-5">
      {/* Hidden video decoder feeding real-time ASCII/Dither/Original canvas */}
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="auto"
        className="hidden"
        aria-hidden="true"
      />

      {/* Station Mission Status Bar + 2-Tab Switcher (12 Memories vs Custom 4-Cut Camera) */}
      <div className="flex flex-col gap-3 border-b border-[rgba(239,233,222,0.08)] pb-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 rounded-[8px] border border-[rgba(239,233,222,0.08)] bg-[#161513] p-1 w-fit">
          <button
            type="button"
            onClick={() => {
              retroAudio.playUiClick();
              setLabTab('memories');
            }}
            className={`rounded-[6px] px-3 py-1.5 text-[13px] transition-colors ${
              labTab === 'memories'
                ? 'bg-[#efe9de] text-[#161513] font-medium'
                : 'text-[#aaa398] hover:text-[#efe9de]'
            }`}
          >
            ม้วนฟิล์ม 12 ความทรงจำ
          </button>
          <button
            type="button"
            onClick={() => {
              retroAudio.playUiClick();
              setLabTab('maker');
            }}
            className={`rounded-[6px] px-3 py-1.5 text-[13px] transition-colors ${
              labTab === 'maker'
                ? 'bg-[#e07a3d] text-[#161513] font-medium'
                : 'text-[#aaa398] hover:text-[#efe9de]'
            }`}
          >
            กดถ่าย 4-Cut เอง (3-2-1 แชะ)
          </button>
        </div>

        <div className="flex items-center gap-2 text-[13px] text-[#aaa398]">
          {alreadyCleared || justUnlocked ? (
            <button
              type="button"
              onClick={onClose}
              className="ui-btn-accent flex h-8 items-center gap-1.5 px-3 text-[13px]"
            >
              <Check className="h-4 w-4" strokeWidth={1.5} />
              <span>ปลดล็อก +{HOURS_PER_STATION.toLocaleString('en-US')} hrs แล้ว · กลับโถง</span>
            </button>
          ) : (
            <span className="flex items-center gap-1.5">
              <Camera className="h-4 w-4 text-[#e07a3d]" strokeWidth={1.5} />
              <span>ลองสลับโหมดแปลงภาพ 3 โหมด ({triedModes.size}/3) หรือถ่าย 4-Cut เอง</span>
            </span>
          )}
        </div>
      </div>

      {labTab === 'maker' ? (
        <CustomPhotoboothMaker
          onShotSnapped={() => {
            if (!clearedTriggeredRef.current) {
              clearedTriggeredRef.current = true;
              setJustUnlocked(true);
              onCompleteRef.current();
            }
          }}
        />
      ) : (
      <>

      {/* Main Split: Projector Canvas + Controls & Side-by-Side Comparison */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left/Main Projector Canvas (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative overflow-hidden rounded-[12px] border border-[rgba(239,233,222,0.1)] bg-[#12110f]">
            <div className="flex items-center justify-between border-b border-[rgba(239,233,222,0.08)] bg-[#161513] px-3 py-2">
              <span className="font-mono-tabular text-[12px] text-[#aaa398]">
                {selected.title}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono-tabular text-[11px] text-[#e07a3d]">
                  {activeFilterMeta.label}
                </span>
                {selected.type === 'video' && mode !== 'cartoon' && (
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="ui-btn-secondary flex h-7 w-7 items-center justify-center rounded-[6px]"
                    aria-label={videoPlaying ? 'หยุดวิดีโอชั่วคราว' : 'เล่นวิดีโอต่อ'}
                  >
                    {videoPlaying ? (
                      <Pause className="h-3.5 w-3.5" strokeWidth={1.5} />
                    ) : (
                      <Play className="h-3.5 w-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="relative aspect-[4/3] w-full bg-[#12110f]">
              <canvas
                ref={canvasRef}
                width={560}
                height={420}
                className="pixel-canvas block h-full w-full object-contain"
                aria-label={`ภาพ ${selected.title} ในโหมด ${activeFilterMeta.label}`}
              />
              {mode !== 'cartoon' && !mediaReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#12110f] text-[13px] text-[#8a847a]">
                  กำลังโหลดฟิล์ม...
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[rgba(239,233,222,0.08)] bg-[#161513] px-3 py-2 text-[13px] text-[#aaa398]">
              <span className="truncate">{selected.caption}</span>
              <button
                type="button"
                onClick={handleCopyAscii}
                disabled={!mediaReady}
                className="ui-btn-secondary flex h-7 shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 text-[12px] disabled:opacity-40"
                title="คัดลอกภาพนี้เป็นโค้ดข้อความ ASCII 10080"
              >
                {asciiCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#4cc38a]" strokeWidth={1.5} />
                    <span className="text-[#4cc38a]">คัดลอกแล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#aaa398]" strokeWidth={1.5} />
                    <span>คัดลอก ASCII</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Mode Controls + Side-by-Side Comparison (Original <-> Pixel Cartoon) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="ui-raised rounded-[12px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-medium text-[#efe9de]">โหมดแปลงภาพด้วยโค้ด</p>
              <span className="font-mono-tabular text-[12px] text-[#8a847a]">Hand-coded Canvas</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {FILTER_OPTIONS.map((opt) => {
                const active = mode === opt.id;
                const tried = triedModes.has(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleModeChange(opt.id)}
                    className={`flex flex-col items-start gap-0.5 rounded-[8px] border px-3 py-2.5 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${
                      active
                        ? 'border-[#e07a3d] bg-[#2a221c] text-[#efe9de]'
                        : 'border-[rgba(239,233,222,0.08)] bg-[#1c1a18] text-[#aaa398] hover:border-[rgba(239,233,222,0.16)] hover:text-[#efe9de]'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-mono-tabular text-[13px] font-medium">{opt.label}</span>
                      {tried && <span className="h-1.5 w-1.5 rounded-full bg-[#4cc38a]" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-[12px] text-[#8a847a]">{activeFilterMeta.desc}</p>

            {(mode === 'ascii' || mode === 'dither') && (
              <div className="flex items-center justify-between border-t border-[rgba(239,233,222,0.08)] pt-3">
                <span className="text-[12px] text-[#aaa398]">ความละเอียดจุด</span>
                <div className="flex gap-1">
                  {DENSITY_OPTIONS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        retroAudio.playUiClick();
                        setDensity(d.id);
                      }}
                      className={`rounded-[6px] px-2.5 py-1 text-[12px] transition-colors ${
                        density === d.id
                          ? 'bg-[#efe9de] text-[#161513] font-medium'
                          : 'bg-[#1c1a18] text-[#aaa398] hover:text-[#efe9de]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Side-by-Side Comparison Card: Shows Real Photo/Video when in Cartoon mode, or Cartoon when in ASCII/Original mode */}
          <div className="ui-raised rounded-[12px] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-medium text-[#efe9de]">
                {mode === 'cartoon' ? 'เทียบกับต้นฉบับจริง' : 'เวอร์ชันการ์ตูน Pixel Art'}
              </p>
              <button
                type="button"
                onClick={() => handleModeChange(mode === 'cartoon' ? 'original' : 'cartoon')}
                className="font-mono-tabular text-[12px] text-[#e07a3d] hover:underline"
              >
                {mode === 'cartoon' ? 'สลับขึ้นจอใหญ่' : 'ดูการ์ตูนจอใหญ่'}
              </button>
            </div>

            {mode === 'cartoon' ? (
              <div className="overflow-hidden rounded-[8px] border border-[rgba(239,233,222,0.1)] bg-[#12110f] aspect-[4/3] flex items-center justify-center">
                {selected.type === 'video' ? (
                  <video
                    key={selected.src}
                    src={selected.src}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <img
                    src={selected.src}
                    alt={selected.title}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
            ) : (
              <div className="overflow-hidden rounded-[8px] border border-[rgba(239,233,222,0.1)] bg-[#12110f]">
                <canvas
                  ref={sideCartoonRef}
                  width={320}
                  height={240}
                  className="pixel-canvas block w-full h-auto"
                  aria-label="เวอร์ชันการ์ตูน Pixel Art ขยับได้"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Film Reel Selector — All 12 Active Media Files */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-medium text-[#aaa398]">ม้วนฟิล์มทั้งหมด (9 รูป + 3 วิดีโอ)</p>
          <span className="font-mono-tabular text-[12px] text-[#8a847a]">
            ทุกช็อตมีทั้งการ์ตูน Pixel Art และภาพจริง
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {MEDIA_MEMORIES.map((item, idx) => {
            const active = selected.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectMedia(item)}
                className={`flex items-center gap-2 rounded-[8px] border px-2.5 py-2 text-left transition-[background-color,border-color] duration-150 ${
                  active
                    ? 'border-[#e07a3d] bg-[#2a221c] text-[#efe9de]'
                    : 'border-[rgba(239,233,222,0.08)] bg-[#1c1a18] text-[#aaa398] hover:border-[rgba(239,233,222,0.16)] hover:text-[#efe9de]'
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-[#161513] text-[#8a847a]">
                  {item.type === 'video' ? (
                    <Film className="h-3.5 w-3.5 text-[#e07a3d]" strokeWidth={1.5} />
                  ) : (
                    <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.5} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-medium">{item.title}</p>
                  <p className="font-mono-tabular text-[11px] text-[#8a847a]">
                    {String(idx + 1).padStart(2, '0')} · {item.type === 'video' ? 'MP4' : 'JPG'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      </>
      )}
    </div>
  );
}
