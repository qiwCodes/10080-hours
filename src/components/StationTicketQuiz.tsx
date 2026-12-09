import { useState } from 'react';
import { ArrowRight, Check, Ticket } from 'lucide-react';
import { HOURS_PER_STATION, QUIZ_QUESTIONS } from '../data/story';
import { retroAudio } from '../engine/retroAudio';
import { PixelSpriteBadge } from './PixelSpriteBadge';

interface StationTicketQuizProps {
  alreadyCleared: boolean;
  onComplete: () => void;
  onClose: () => void;
}

export function StationTicketQuiz({
  alreadyCleared,
  onComplete,
  onClose,
}: StationTicketQuizProps) {
  const [step, setStep] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>('idle');
  const [finished, setFinished] = useState(false);

  const current = QUIZ_QUESTIONS[step];

  const handleSelect = (idx: number) => {
    if (status === 'correct') return;
    retroAudio.unlock();
    setSelectedIdx(idx);

    if (idx === current.correctIndex) {
      setStatus('correct');
      retroAudio.playCorrect();
    } else {
      setStatus('wrong');
      retroAudio.playWrong();
    }
  };

  const handleNext = () => {
    retroAudio.playUiClick();
    if (step + 1 < QUIZ_QUESTIONS.length) {
      setStep((s) => s + 1);
      setSelectedIdx(null);
      setStatus('idle');
    } else {
      setFinished(true);
      retroAudio.playStationClear();
      onComplete();
    }
  };

  if (finished) {
    return (
      <div className="animate-enter space-y-6">
        <div className="ui-raised flex flex-col items-center gap-4 rounded-[12px] p-6 text-center">
          <div className="flex items-end gap-4">
            <PixelSpriteBadge character="kayam" scale={4} />
            <PixelSpriteBadge character="couple" mood="happy" scale={3} />
            <PixelSpriteBadge character="pungpui" scale={4} />
          </div>

          <div className="space-y-1">
            <p className="font-mono-tabular text-[13px] text-[#e07a3d]">
              +{HOURS_PER_STATION.toLocaleString('en-US')} hrs · ตอกตั๋วเรียบร้อย
            </p>
            <h3 className="text-[20px] font-medium text-[#efe9de]">
              ตรวจตั๋วผ่านครบทั้ง 3 ข้อแล้วอ้วน
            </h3>
            <p className="mx-auto max-w-md text-[14px] text-[#aaa398]">
              กะหย่ำ 3 เขา กับพุงพุ้ยปลาดาวยืนยันตัวจริง เสื้อขาววันถ่าย Photobooth ก็จำแม่น ไปต่อด่านถัดไปในโถงโรงหนังได้เลย
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="ui-btn-primary h-10 px-5 text-[14px]">
            กลับไปโถงโรงหนัง
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Progress indicator */}
      <div className="flex items-center justify-between border-b border-[rgba(239,233,222,0.08)] pb-4">
        <div className="flex items-center gap-2 text-[13px] text-[#aaa398]">
          <Ticket className="h-4 w-4 text-[#e07a3d]" strokeWidth={1.5} />
          <span>Box Office Quiz</span>
          {alreadyCleared && (
            <span className="font-mono-tabular text-[12px] text-[#4cc38a]">· เคลียร์แล้ว</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular text-[12px] text-[#8a847a]">
            {step + 1} / {QUIZ_QUESTIONS.length}
          </span>
          <div className="flex gap-1">
            {QUIZ_QUESTIONS.map((q, i) => (
              <span
                key={q.id}
                className={`h-1.5 w-6 rounded-[2px] ${
                  i < step ? 'bg-[#4cc38a]' : i === step ? 'bg-[#e07a3d]' : 'bg-[#262421]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Fox Character Dialogue Box */}
      <div className="ui-raised flex items-center gap-4 rounded-[12px] p-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[8px] bg-[#161513] border border-[rgba(239,233,222,0.08)]">
          <PixelSpriteBadge character="fox" mood={status === 'correct' ? 'happy' : 'idle'} scale={2} />
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-mono-tabular text-[12px] text-[#8a847a]">เค้า · พนักงานตรวจตั๋ว</p>
          <p className="text-[17px] font-medium leading-[1.4] text-[#efe9de]">
            {current.question}
          </p>
        </div>
      </div>

      {/* 4 Answer Options on strict 4px spacing */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {current.options.map((opt, idx) => {
          const isSelected = selectedIdx === idx;
          const isCorrectChoice = status === 'correct' && idx === current.correctIndex;
          const isWrongChoice = status === 'wrong' && isSelected;

          let stateStyle =
            'bg-[#1c1a18] border-[rgba(239,233,222,0.08)] text-[#efe9de] hover:bg-[#262421] hover:border-[rgba(239,233,222,0.16)]';
          if (isCorrectChoice) {
            stateStyle = 'bg-[#1f2e26] border-[#4cc38a]/50 text-[#efe9de]';
          } else if (isWrongChoice) {
            stateStyle = 'bg-[#2e1d1c] border-[#e5484d]/50 text-[#efe9de]';
          }

          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleSelect(idx)}
              className={`flex h-12 items-center justify-between rounded-[8px] border px-4 text-left text-[15px] transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${stateStyle}`}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-[12px] text-[#8a847a]">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </div>
              {isCorrectChoice && <Check className="h-4 w-4 text-[#4cc38a]" strokeWidth={1.5} />}
            </button>
          );
        })}
      </div>

      {/* Feedback & Continue Bar */}
      <div className="flex min-h-[44px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-1">
        <p
          className={`text-[14px] ${
            status === 'correct'
              ? 'text-[#4cc38a]'
              : status === 'wrong'
                ? 'text-[#e07a3d]'
                : 'text-[#8a847a]'
          }`}
        >
          {status === 'correct'
            ? current.correctFeedback
            : status === 'wrong'
              ? current.wrongFeedback
              : 'เลือกคำตอบที่ถูกต้องเพื่อตอกตั๋ว'}
        </p>

        {status === 'correct' && (
          <button
            type="button"
            onClick={handleNext}
            className="ui-btn-accent flex h-10 shrink-0 items-center justify-center gap-2 px-4 text-[14px]"
          >
            <span>{step + 1 < QUIZ_QUESTIONS.length ? 'ข้อถัดไป' : 'รับตั๋ว +2,520 hrs'}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </div>
    </div>
  );
}
