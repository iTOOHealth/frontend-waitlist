"use client";

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  FiEye,
  FiArrowRight,
  FiArrowLeft,
  FiCheck,
  FiRefreshCw,
} from 'react-icons/fi';
import { ROUND_1_QUESTIONS, ROUND_2_QUESTIONS } from '@/app/lib/triviaConfig';

type Stage =
  | 'welcome'
  | 'r1-0'
  | 'r1-1'
  | 'intermission'
  | 'r2-0'
  | 'r2-1'
  | 'r2-2'
  | 'r2-3'
  | 'done';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const SNOWFLAKES = [
  { left: '5%', size: 13, delay: '0s', duration: '9s', char: '❄', color: 'rgba(255,255,255,0.45)' },
  { left: '14%', size: 16, delay: '2s', duration: '11s', char: '✦', color: 'rgba(255,230,0,0.55)' },
  { left: '24%', size: 11, delay: '4s', duration: '8.5s', char: '❄', color: 'rgba(255,255,255,0.4)' },
  { left: '36%', size: 14, delay: '1s', duration: '12s', char: '•', color: 'rgba(255,230,0,0.5)' },
  { left: '48%', size: 12, delay: '3.5s', duration: '9.5s', char: '❄', color: 'rgba(255,255,255,0.35)' },
  { left: '60%', size: 15, delay: '0.5s', duration: '13s', char: '✦', color: 'rgba(255,230,0,0.45)' },
  { left: '72%', size: 12, delay: '2.5s', duration: '10s', char: '❄', color: 'rgba(255,255,255,0.45)' },
  { left: '83%', size: 17, delay: '4.5s', duration: '11.5s', char: '✦', color: 'rgba(255,230,0,0.5)' },
  { left: '92%', size: 12, delay: '1.5s', duration: '8.8s', char: '❄', color: 'rgba(255,255,255,0.4)' },
];

function ArcadeBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      <style>{`
        @keyframes itooSnow {
          0% { transform: translateY(-10vh) translateX(0px) rotate(0deg); }
          50% { transform: translateY(50vh) translateX(18px) rotate(180deg); }
          100% { transform: translateY(112vh) translateX(-10px) rotate(360deg); }
        }
      `}</style>
      {/* Electric blue polka/grid arcade texture */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(#FFE600 1.25px, transparent 1.25px)',
          backgroundSize: '28px 28px',
        }}
      />
      {/* Vibrant ambient glows */}
      <div className="absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full bg-[#38BDF8]/30 blur-3xl" />
      <div className="absolute -bottom-28 -right-20 w-[440px] h-[440px] rounded-full bg-[#FFE600]/20 blur-3xl" />
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            top: '-5vh',
            left: flake.left,
            fontSize: `${flake.size}px`,
            color: flake.color,
            animation: `itooSnow ${flake.duration} linear ${flake.delay} infinite`,
          }}
        >
          {flake.char}
        </span>
      ))}
    </div>
  );
}

function TriviaGameContent() {
  const searchParams = useSearchParams();
  const refCode = searchParams.get('ref') || '';

  const [stage, setStage] = useState<Stage>('welcome');
  const [r1Answers, setR1Answers] = useState<{ q1?: 'Yes' | 'No'; q2?: 'Yes' | 'No' }>({});
  const [r2Answers, setR2Answers] = useState<{
    challenge?: string;
    action?: string;
    actionOther?: string;
    value?: string;
    hesitation?: string;
  }>({});
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [autoAdvanceTimer, setAutoAdvanceTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    };
  }, [autoAdvanceTimer]);

  const fireMiniConfetti = () => {
    confetti({
      particleCount: 42,
      spread: 65,
      origin: { y: 0.62 },
      colors: ['#FFE600', '#1D4ED8', '#38BDF8', '#FFFFFF'],
    });
  };

  const fireGrandConfetti = () => {
    const end = Date.now() + 950;
    const frame = () => {
      confetti({
        particleCount: 6,
        angle: 60,
        spread: 58,
        origin: { x: 0, y: 0.7 },
        colors: ['#FFE600', '#2563EB', '#38BDF8', '#FFFFFF'],
      });
      confetti({
        particleCount: 6,
        angle: 120,
        spread: 58,
        origin: { x: 1, y: 0.7 },
        colors: ['#FFE600', '#2563EB', '#38BDF8', '#FFFFFF'],
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

  const computeScore = () => {
    let score = 0;
    if (r1Answers.q1 === ROUND_1_QUESTIONS[0].correctAnswer) score += 1;
    if (r1Answers.q2 === ROUND_1_QUESTIONS[1].correctAnswer) score += 1;
    return score;
  };

  const submitResponses = useCallback(
    async (finalR2: typeof r2Answers) => {
      setSaveState('saving');
      try {
        const res = await fetch('/api/trivia', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            referralCode: refCode || null,
            r1q1Answer: r1Answers.q1,
            r1q2Answer: r1Answers.q2,
            r2q1Challenge: finalR2.challenge,
            r2q2Action: finalR2.action,
            r2q2Other: finalR2.action === 'Other.' ? finalR2.actionOther || null : null,
            r2q3Value: finalR2.value,
            r2q4Hesitation: finalR2.hesitation,
          }),
        });
        if (!res.ok) throw new Error('Failed to save');
        setSaveState('saved');
      } catch (err) {
        console.error('Error saving trivia responses:', err);
        setSaveState('error');
      }
    },
    [refCode, r1Answers]
  );

  const progressMap: Record<Stage, number> = {
    welcome: 0,
    'r1-0': 16,
    'r1-1': 33,
    intermission: 38,
    'r2-0': 50,
    'r2-1': 66,
    'r2-2': 82,
    'r2-3': 96,
    done: 100,
  };

  const handleR1Pick = (qIndex: 0 | 1, answer: 'Yes' | 'No') => {
    const q = ROUND_1_QUESTIONS[qIndex];
    if (r1Answers[q.id]) return;
    setR1Answers((prev) => ({ ...prev, [q.id]: answer }));
    if (answer === q.correctAnswer) {
      fireMiniConfetti();
    }
  };

  const handleR2Pick = (qIndex: 0 | 1 | 2 | 3, option: string) => {
    const q = ROUND_2_QUESTIONS[qIndex];
    const updated = { ...r2Answers, [q.id]: option };
    setR2Answers(updated);

    if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);

    if (q.allowOther && option === 'Other.') {
      return;
    }

    const timer = setTimeout(() => {
      if (qIndex < 3) {
        setStage(`r2-${qIndex + 1}` as Stage);
      } else {
        setStage('done');
        fireGrandConfetti();
        submitResponses(updated);
      }
    }, 320);
    setAutoAdvanceTimer(timer);
  };

  const handleR2OtherContinue = () => {
    setStage('r2-2');
  };

  const renderR1 = (qIndex: 0 | 1) => {
    const q = ROUND_1_QUESTIONS[qIndex];
    const picked = r1Answers[q.id];
    const isCorrect = picked === q.correctAnswer;

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1D4ED8] text-[#FFE600] px-3.5 py-1.5 shadow-sm">
            <span>⚡</span> Round 1 · Eye Facts
          </span>
          <span className="text-[#1D4ED8] bg-blue-50 border-2 border-blue-200 rounded-full px-3 py-1 font-mono">
            {qIndex + 1} / {ROUND_1_QUESTIONS.length}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-[#0A1E5E] leading-snug">
          {q.question}
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {q.options.map((opt) => {
            const isPicked = picked === opt;
            const isAnswer = opt === q.correctAnswer;

            let cardStyle =
              'bg-blue-50 border-[#1D4ED8] text-[#0A1E5E] shadow-[0_5px_0_#1D4ED8] hover:bg-[#FFE600] hover:border-[#0A1E5E] hover:shadow-[0_5px_0_#0A1E5E] active:translate-y-1 active:shadow-none';
            if (picked) {
              if (isAnswer) {
                cardStyle =
                  'bg-[#FFE600] border-[#0A1E5E] text-[#0A1E5E] shadow-[0_5px_0_#0A1E5E]';
              } else if (isPicked && !isAnswer) {
                cardStyle = 'bg-blue-100 border-blue-400 text-blue-900 shadow-none';
              } else {
                cardStyle = 'bg-slate-100 border-slate-300 text-slate-400 opacity-60 shadow-none';
              }
            }

            return (
              <motion.button
                key={opt}
                whileTap={!picked ? { scale: 0.97 } : {}}
                onClick={() => handleR1Pick(qIndex, opt)}
                disabled={Boolean(picked)}
                className={`relative rounded-2xl border-[3px] py-6 px-4 text-lg sm:text-xl font-black transition-all cursor-pointer disabled:cursor-default ${cardStyle}`}
              >
                <span className="flex flex-col items-center gap-1.5">
                  <span className="text-3xl">{opt === 'Yes' ? '👍' : '👎'}</span>
                  <span>{opt}</span>
                </span>
                {picked && isAnswer && (
                  <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#0A1E5E] text-[#FFE600] flex items-center justify-center">
                    <FiCheck size={14} strokeWidth={3} />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {picked && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="space-y-4"
            >
              <div
                className={`rounded-2xl border-[3px] p-4 sm:p-5 text-sm sm:text-base leading-relaxed ${
                  isCorrect
                    ? 'bg-[#FFFBEB] border-[#FFE600] text-[#0A1E5E]'
                    : 'bg-blue-50 border-[#1D4ED8] text-[#0A1E5E]'
                }`}
              >
                <div className="font-black text-base mb-1.5 flex items-center gap-2">
                  <span>{isCorrect ? '🎉' : '💡'}</span>
                  <span>
                    {isCorrect ? 'BOOM! Spot on!' : `Good try! The answer is ${q.correctAnswer}.`}
                  </span>
                </div>
                <p className="text-slate-700 font-medium">{q.fact}</p>
              </div>

              <button
                onClick={() => setStage(qIndex === 0 ? 'r1-1' : 'intermission')}
                className="w-full py-4 px-6 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-[#FFE600] font-black text-base border-[3px] border-[#0A1E5E] shadow-[0_5px_0_#0A1E5E] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>{qIndex === 0 ? 'Next Question' : 'See What’s Next'}</span>
                <FiArrowRight />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  };

  const renderR2 = (qIndex: 0 | 1 | 2 | 3) => {
    const q = ROUND_2_QUESTIONS[qIndex];
    const selected = r2Answers[q.id];
    const showOtherInput = q.allowOther && selected === 'Other.';

    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE600] text-[#0A1E5E] border-2 border-[#0A1E5E] px-3.5 py-1.5">
            <span>🎮</span> Round 2 · Your Picks
          </span>
          <span className="text-[#1D4ED8] bg-blue-50 border-2 border-blue-200 rounded-full px-3 py-1 font-mono">
            {qIndex + 1} / {ROUND_2_QUESTIONS.length}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-black text-[#0A1E5E] leading-snug">
          {q.question}
        </h2>

        <div className="space-y-2.5">
          {q.options.map((opt, idx) => {
            const isSelected = selected === opt;
            return (
              <motion.button
                key={opt}
                whileHover={{ x: 3 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => handleR2Pick(qIndex, opt)}
                className={`w-full text-left rounded-2xl border-[2.5px] px-4 py-3.5 flex items-center gap-3.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#FFE600] border-[#0A1E5E] text-[#0A1E5E] shadow-[0_4px_0_#0A1E5E]'
                    : 'bg-blue-50/70 border-blue-200 text-[#0A1E5E] hover:border-[#1D4ED8] hover:bg-blue-100/80 shadow-[0_3px_0_rgba(29,78,216,0.2)]'
                }`}
              >
                <span
                  className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black ${
                    isSelected
                      ? 'bg-[#0A1E5E] text-[#FFE600]'
                      : 'bg-[#1D4ED8] text-white'
                  }`}
                >
                  {isSelected ? <FiCheck size={14} strokeWidth={3} /> : OPTION_LETTERS[idx]}
                </span>
                <span className="text-sm sm:text-base font-bold leading-snug">
                  {opt}
                </span>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {showOtherInput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3 pt-1 overflow-hidden"
            >
              <input
                type="text"
                value={r2Answers.actionOther || ''}
                onChange={(e) =>
                  setR2Answers((prev) => ({ ...prev, actionOther: e.target.value }))
                }
                placeholder="Tell us what you usually do (optional)..."
                className="w-full rounded-xl bg-white border-[2.5px] border-[#1D4ED8] px-4 py-3 text-sm font-medium text-[#0A1E5E] placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-[#FFE600]/60"
                autoFocus
              />
              <button
                onClick={handleR2OtherContinue}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#1D4ED8] hover:bg-[#1E40AF] text-[#FFE600] font-black text-sm sm:text-base border-[3px] border-[#0A1E5E] shadow-[0_4px_0_#0A1E5E] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>Continue</span>
                <FiArrowRight />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="pt-1 flex items-center justify-between">
          <button
            onClick={() =>
              setStage(qIndex === 0 ? 'intermission' : (`r2-${qIndex - 1}` as Stage))
            }
            className="text-xs sm:text-sm font-bold text-[#1D4ED8] hover:text-[#0A1E5E] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <FiArrowLeft size={14} />
            Back
          </button>
          <span className="text-xs font-semibold text-slate-400">Tap an option to continue</span>
        </div>
      </div>
    );
  };

  return (
    <main className="relative min-h-screen bg-gradient-to-br from-[#0A1E5E] via-[#1238B8] to-[#1D4ED8] text-white flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      <ArcadeBackdrop />

      {/* Top brand bar */}
      <div className="relative z-10 w-full max-w-lg mb-5 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <span className="inline-flex items-center justify-center rounded-full bg-[#FFE600] border-2 border-[#0A1E5E] px-3.5 py-1 text-xs font-black tracking-widest text-[#0A1E5E] shadow-[0_3px_0_#0A1E5E]">
            iTOO
          </span>
          <span className="text-xs font-bold text-blue-100 group-hover:text-[#FFE600] transition-colors">
            Christmas Trivia ❄️
          </span>
        </Link>
        {stage !== 'welcome' && stage !== 'done' && (
          <span className="text-xs font-mono bg-[#0A1E5E]/70 border border-[#FFE600]/60 text-[#FFE600] rounded-full px-3 py-1 font-extrabold">
            {progressMap[stage]}%
          </span>
        )}
      </div>

      {/* Chunky Progress Bar */}
      {stage !== 'welcome' && stage !== 'done' && (
        <div className="relative z-10 w-full max-w-lg h-3.5 rounded-full bg-[#0A1E5E] border-2 border-white/25 overflow-hidden mb-5 p-0.5">
          <motion.div
            className="h-full rounded-full bg-[#FFE600]"
            initial={false}
            animate={{ width: `${progressMap[stage]}%` }}
            transition={{ type: 'spring', stiffness: 190, damping: 24 }}
          />
        </div>
      )}

      {/* Main Game Card (Bright white arcade card with electric yellow offset shadow) */}
      <div className="relative z-10 w-full max-w-lg rounded-3xl bg-white border-[4px] border-[#0A1E5E] shadow-[10px_10px_0_#FFE600] overflow-hidden">
        <div className="p-6 sm:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={stage}
              initial={{ opacity: 0, y: 16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              {stage === 'welcome' && (
                <div className="text-center space-y-5 py-2">
                  <div className="mx-auto w-16 h-16 rounded-2xl bg-[#FFE600] border-[3px] border-[#0A1E5E] shadow-[0_5px_0_#0A1E5E] flex items-center justify-center text-[#0A1E5E]">
                    <FiEye size={32} />
                  </div>

                  <div className="space-y-2">
                    <span className="inline-block rounded-full bg-[#1D4ED8] text-[#FFE600] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider">
                      🎄 Holiday Mini-Game
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black text-[#0A1E5E] tracking-tight">
                      Christmas Eye-Care Trivia
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-sm mx-auto">
                      Test your eye-health instincts in two quick rounds — and help us shape the future of eye care!
                    </p>
                  </div>

                  <div className="rounded-2xl bg-blue-50 border-2 border-blue-200 p-4 flex items-center justify-around text-xs sm:text-sm">
                    <div>
                      <div className="font-black text-[#1D4ED8] text-xl">2</div>
                      <div className="text-slate-600 font-semibold">Eye Facts</div>
                    </div>
                    <div className="h-8 w-0.5 bg-blue-200" />
                    <div>
                      <div className="font-black text-[#1D4ED8] text-xl">4</div>
                      <div className="text-slate-600 font-semibold">Quick Picks</div>
                    </div>
                    <div className="h-8 w-0.5 bg-blue-200" />
                    <div>
                      <div className="font-black text-[#1D4ED8] text-xl">~45s</div>
                      <div className="text-slate-600 font-semibold">To Finish</div>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStage('r1-0')}
                    className="w-full py-4 px-6 rounded-2xl bg-[#FFE600] hover:bg-[#FACC15] text-[#0A1E5E] font-black text-base sm:text-lg border-[3px] border-[#0A1E5E] shadow-[0_6px_0_#0A1E5E] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Start Playing</span>
                    <FiArrowRight />
                  </motion.button>
                </div>
              )}

              {stage === 'r1-0' && renderR1(0)}
              {stage === 'r1-1' && renderR1(1)}

              {stage === 'intermission' && (
                <div className="text-center space-y-5 py-2">
                  <div className="mx-auto w-14 h-14 rounded-full bg-[#1D4ED8] border-[3px] border-[#0A1E5E] shadow-[0_4px_0_#0A1E5E] flex items-center justify-center text-[#FFE600]">
                    <FiEye size={28} />
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-3xl font-black text-[#0A1E5E] tracking-tight">
                      Nice one! <span aria-hidden="true">👏</span>
                    </h2>
                    <p className="text-xl font-extrabold text-[#1D4ED8]">
                      Let&apos;s take it a step further.
                    </p>
                    <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-sm mx-auto pt-1">
                      Now that we&apos;ve explored a little about eye health, we&apos;d love to understand your experiences and what better eye care would look like for you.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-blue-50 border-[2.5px] border-[#1D4ED8] px-5 py-4 text-center">
                    <div className="font-black text-[#0A1E5E] text-base">
                      Round 2: Your Eye-Care Experience
                    </div>
                    <div className="text-xs sm:text-sm text-[#1D4ED8] font-semibold mt-1">
                      4 short questions · Your opinions matter
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setStage('r2-0')}
                    className="w-full py-4 px-6 rounded-2xl bg-[#FFE600] hover:bg-[#FACC15] text-[#0A1E5E] font-black text-base sm:text-lg border-[3px] border-[#0A1E5E] shadow-[0_6px_0_#0A1E5E] active:translate-y-1 active:shadow-none flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Let&apos;s go</span>
                    <FiArrowRight />
                  </motion.button>
                </div>
              )}

              {stage === 'r2-0' && renderR2(0)}
              {stage === 'r2-1' && renderR2(1)}
              {stage === 'r2-2' && renderR2(2)}
              {stage === 'r2-3' && renderR2(3)}

              {stage === 'done' && (
                <div className="text-center space-y-5 py-2">
                  <div className="text-5xl">🏆</div>
                  <div className="space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-black text-[#0A1E5E]">
                      You&apos;re awesome!
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed max-w-sm mx-auto">
                      Thank you for playing and sharing your thoughts — you&apos;re helping us build better eye care for everyone.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#1D4ED8] border-[3px] border-[#0A1E5E] shadow-[0_5px_0_#0A1E5E] p-5 text-white">
                    <div className="text-xs uppercase tracking-wider text-blue-100 font-bold">
                      Round 1 Eye-Facts Score
                    </div>
                    <div className="text-4xl font-black text-[#FFE600] mt-1">
                      {computeScore()} / {ROUND_1_QUESTIONS.length}
                    </div>
                    <div className="text-xs text-blue-100 font-medium mt-1">
                      {computeScore() === 2
                        ? 'Perfect score! Sharp eyes! 👀'
                        : 'Every guess teaches us something new! ⚡'}
                    </div>
                  </div>

                  {saveState === 'saving' && (
                    <p className="text-xs font-bold text-[#1D4ED8] animate-pulse">
                      Saving your responses...
                    </p>
                  )}
                  {saveState === 'saved' && (
                    <p className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1.5">
                      <FiCheck strokeWidth={3} /> Responses recorded — thank you!
                    </p>
                  )}
                  {saveState === 'error' && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-rose-600">
                        Couldn&apos;t save just now. Please tap retry!
                      </p>
                      <button
                        onClick={() => submitResponses(r2Answers)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 border-2 border-rose-400 text-rose-700 text-xs font-bold hover:bg-rose-100 cursor-pointer"
                      >
                        <FiRefreshCw size={12} /> Retry saving
                      </button>
                    </div>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <Link
                      href="/"
                      className="flex-1 py-3.5 px-5 rounded-2xl bg-[#FFE600] hover:bg-[#FACC15] text-[#0A1E5E] font-black text-sm border-[3px] border-[#0A1E5E] shadow-[0_4px_0_#0A1E5E] flex items-center justify-center gap-2 transition-all"
                    >
                      Back to iTOO
                    </Link>
                    <button
                      onClick={() => {
                        setR1Answers({});
                        setR2Answers({});
                        setSaveState('idle');
                        setStage('welcome');
                      }}
                      className="py-3.5 px-5 rounded-2xl bg-blue-50 hover:bg-blue-100 border-[3px] border-[#1D4ED8] text-[#1D4ED8] font-black text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <FiRefreshCw size={14} /> Play Again
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <p className="relative z-10 mt-6 text-xs font-semibold text-blue-100/80 text-center">
        Merry Christmas from the iTOO Team 💛
      </p>
    </main>
  );
}

export default function TriviaPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#1238B8] flex items-center justify-center text-[#FFE600] font-bold text-sm">
          Loading Christmas Trivia...
        </div>
      }
    >
      <TriviaGameContent />
    </Suspense>
  );
}
