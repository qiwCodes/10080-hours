import { useEffect, useRef } from 'react';
import {
  BAMEE_SPRITES,
  FOX_SPRITES,
  PLUSHIE_KAYAM_3_HORNS,
  PLUSHIE_PUNGPUI_STARFISH,
  drawPhotoboothVignette,
  drawPixelGrid,
} from '../engine/pixelSprites';

interface CharacterBadgeProps {
  character: 'bamee' | 'fox' | 'couple' | 'kayam' | 'pungpui';
  mood?: 'idle' | 'happy';
  scale?: number;
  className?: string;
}

export function PixelSpriteBadge({
  character,
  mood = 'idle',
  scale = 3,
  className = '',
}: CharacterBadgeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const width =
    character === 'couple'
      ? 36 * scale
      : 16 * scale;
  const height =
    character === 'kayam'
      ? 16 * scale
      : character === 'pungpui'
        ? 18 * scale
        : 22 * scale;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let tick = 0;
    let last = 0;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 180) return;
      last = now;
      tick++;

      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (character === 'kayam') {
        drawPixelGrid(ctx, PLUSHIE_KAYAM_3_HORNS, 0, tick % 6 === 0 ? 1 : 0, { scale });
        return;
      }
      if (character === 'pungpui') {
        drawPixelGrid(ctx, PLUSHIE_PUNGPUI_STARFISH, 0, tick % 6 === 3 ? 1 : 0, { scale });
        return;
      }

      const blink = tick % 18 === 0;
      const frame = mood === 'happy' ? 'happy' : blink ? 'blink' : tick % 4 < 2 ? 'idle0' : 'idle1';

      if (character === 'bamee') {
        drawPixelGrid(ctx, BAMEE_SPRITES[frame], 0, 0, { scale });
      } else if (character === 'fox') {
        drawPixelGrid(ctx, FOX_SPRITES[frame], 0, 0, { scale });
      } else {
        drawPixelGrid(ctx, BAMEE_SPRITES[frame], 0, 0, { scale });
        drawPixelGrid(ctx, FOX_SPRITES[frame], 20 * scale, 0, { scale, flipX: true });
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [character, mood, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={`pixel-canvas block shrink-0 ${className}`}
      aria-hidden="true"
    />
  );
}

interface VignetteCanvasProps {
  poseIndex: 0 | 1 | 2 | 3 | 'cycle';
  scale?: number;
  className?: string;
}

export function PixelPhotoboothVignette({
  poseIndex,
  scale = 3,
  className = '',
}: VignetteCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let tick = 0;
    let last = 0;
    let prevPose: 0 | 1 | 2 | 3 = poseIndex === 'cycle' ? 0 : poseIndex;
    let flashFrames = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 90) return;
      last = now;
      tick++;

      ctx.imageSmoothingEnabled = false;
      const activePose: 0 | 1 | 2 | 3 =
        poseIndex === 'cycle' ? ((Math.floor(tick / 26) % 4) as 0 | 1 | 2 | 3) : poseIndex;

      if (activePose !== prevPose) {
        prevPose = activePose;
        flashFrames = 3;
      }

      const flashAlpha = flashFrames > 0 ? flashFrames * 0.2 : 0;
      if (flashFrames > 0) flashFrames--;

      drawPhotoboothVignette(ctx, activePose, tick, 0, 0, scale, flashAlpha);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [poseIndex, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={96 * scale}
      height={64 * scale}
      className={`pixel-canvas block w-full h-auto rounded-[8px] border border-[rgba(239,233,222,0.1)] ${className}`}
      aria-label="Diary Photobooth animated pixel art scene"
    />
  );
}
