import { describe, expect, it } from 'vitest';
import {
  ARCADE_TARGET_SCORE,
  HOURS_PER_STATION,
  LOVE_LETTER,
  MEDIA_MEMORIES,
  QUIZ_QUESTIONS,
  STATIONS,
  TOTAL_HOURS,
  calculateUnlockedHours,
} from './story';

describe('story data integrity', () => {
  it('sums four stations to exactly 10,080 hours', () => {
    const sum = STATIONS.reduce((acc, s) => acc + s.hoursReward, 0);
    expect(STATIONS).toHaveLength(4);
    expect(HOURS_PER_STATION).toBe(2520);
    expect(sum).toBe(TOTAL_HOURS);
    expect(ARCADE_TARGET_SCORE).toBe(14);
  });

  it('deduplicates completed stations when calculating hours', () => {
    expect(calculateUnlockedHours([])).toBe(0);
    expect(calculateUnlockedHours(['ticket', 'ticket'])).toBe(2520);
    expect(calculateUnlockedHours(['ticket', 'arcade', 'photobooth', 'screening'])).toBe(10080);
  });

  it('contains exact personal quiz questions and answers', () => {
    expect(QUIZ_QUESTIONS).toHaveLength(3);
    expect(QUIZ_QUESTIONS[0].options[QUIZ_QUESTIONS[0].correctIndex]).toBe('3 เขา');
    expect(QUIZ_QUESTIONS[1].options[QUIZ_QUESTIONS[1].correctIndex]).toBe('ปลาดาว');
    expect(QUIZ_QUESTIONS[2].options[QUIZ_QUESTIONS[2].correctIndex]).toBe('ขาว');
  });

  it('preserves the exact anniversary letter verbatim', () => {
    expect(LOVE_LETTER.body).toContain('สวัสดีอ้วน');
    expect(LOVE_LETTER.body).toContain('ไอตัวป่วน');
    expect(LOVE_LETTER.body).toContain('5555555');
    expect(LOVE_LETTER.body).toContain('My Bamee');
  });

  it('maps all 12 active media files without touching no use folder', () => {
    expect(MEDIA_MEMORIES).toHaveLength(12);
    const images = MEDIA_MEMORIES.filter((m) => m.type === 'image');
    const videos = MEDIA_MEMORIES.filter((m) => m.type === 'video');
    expect(images).toHaveLength(9);
    expect(videos).toHaveLength(3);
    for (const m of MEDIA_MEMORIES) {
      expect(m.src.startsWith('/media/')).toBe(true);
      expect(m.src).not.toContain('no use');
    }
  });
});
