import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ExternalLink, Award } from 'lucide-react';
import { QUIZ_QUESTIONS, Language } from '../data/economyData';

interface QuizViewProps {
  lang: Language;
}

const BEST_SCORE_STORAGE_KEY = 'nepal-economy-quiz-best';

export const QuizView: React.FC<QuizViewProps> = ({ lang }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(BEST_SCORE_STORAGE_KEY);
      return saved ? Number(saved) : 0;
    } catch {
      return 0;
    }
  });

  const question = QUIZ_QUESTIONS[currentIdx];
  const total = QUIZ_QUESTIONS.length;

  useEffect(() => {
    if (finished && score > bestScore) {
      setBestScore(score);
      try {
        localStorage.setItem(BEST_SCORE_STORAGE_KEY, String(score));
      } catch {
        // Ignore storage restrictions
      }
    }
  }, [finished, score, bestScore]);

  const handleChoose = (optIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    if (optIdx === question.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= total) {
      setFinished(true);
    } else {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <section aria-labelledby="quiz-heading" className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-6">
        <div>
          <p className="text-xs font-medium text-stone-500 dark:text-slate-400">
            {lang === 'en'
              ? '10-Question Knowledge Check · Nepal Economic History'
              : '१०-प्रश्न ज्ञान परीक्षण · नेपालको आर्थिक इतिहास'}
          </p>
          <h2 id="quiz-heading" className="text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-slate-50 mt-1">
            {lang === 'en' ? 'Test Your Understanding' : 'आफ्नो आर्थिक ज्ञान जाँच्नुहोस्'}
          </h2>
        </div>

        <div className="text-xs font-mono-tabular text-stone-500 dark:text-slate-400 flex items-center gap-3">
          <span>
            {lang === 'en' ? 'Current Score:' : 'हालको अंक:'} {score}/{total}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {lang === 'en' ? 'Personal Best:' : 'उच्चतम अंक:'} {bestScore}/{total}
          </span>
        </div>
      </div>

      {finished ? (
        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-8 sm:p-10 max-w-2xl mx-auto text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-sky-950/60 text-blue-700 dark:text-sky-400 flex items-center justify-center mx-auto">
            <Award className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-2xl font-semibold text-stone-900 dark:text-slate-50">
            {lang === 'en' ? 'Quiz Completed' : 'प्रश्नोत्तरी सम्पन्न भयो'}
          </h3>
          <p className="text-4xl font-semibold font-mono-tabular text-blue-700 dark:text-sky-400">
            {score} / {total}
          </p>
          <p className="text-sm text-stone-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
            {score >= 8
              ? lang === 'en'
                ? 'Strong command of Nepal’s macroeconomic milestones, trade corridors, and policy shifts.'
                : 'नेपालको समष्टिगत आर्थिक इतिहास र नीतिगत मोडहरूबारे उत्कृष्ट जानकारी!'
              : lang === 'en'
              ? 'Good effort! Explore the Timeline and Charts sections to review each policy shock and indicator.'
              : 'राम्रो प्रयास! समयरेखा र चार्ट खण्डहरू हेरेर थप अभ्यास गर्नुहोस्।'}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950 hover:bg-blue-800 dark:hover:bg-sky-400 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'en' ? 'Retake Quiz' : 'फेरि प्रयास गर्नुहोस्'}</span>
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 max-w-3xl mx-auto space-y-6">
          {/* Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono-tabular text-stone-500 dark:text-slate-400">
              <span>
                {lang === 'en' ? 'Question' : 'प्रश्न'} {currentIdx + 1} / {total}
              </span>
              <span>{Math.round(((currentIdx + 1) / total) * 100)}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-stone-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-700 dark:bg-sky-400 transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / total) * 100}%` }}
              />
            </div>
          </div>

          <h3 className="text-lg sm:text-xl font-semibold text-stone-900 dark:text-slate-50 leading-snug">
            {question.question[lang]}
          </h3>

          <div className="space-y-2.5">
            {question.options.map((opt, idx) => {
              const isAnswered = selectedOption !== null;
              const isCorrect = idx === question.correctIndex;
              const isSelected = idx === selectedOption;

              let styleClass =
                'bg-stone-50 dark:bg-slate-800/60 border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-100 hover:border-blue-700 dark:hover:border-sky-400';
              if (isAnswered) {
                if (isCorrect) {
                  styleClass =
                    'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 text-emerald-950 dark:text-emerald-200';
                } else if (isSelected) {
                  styleClass =
                    'bg-red-50 dark:bg-red-950/40 border-red-600 text-red-950 dark:text-red-200';
                } else {
                  styleClass =
                    'bg-stone-50/50 dark:bg-slate-900 border-stone-200/60 dark:border-slate-800 text-stone-400 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleChoose(idx)}
                  className={`w-full text-left px-4 py-3.5 rounded-lg border text-sm font-medium flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                >
                  <span>{opt[lang]}</span>
                  {isAnswered && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                  )}
                  {isAnswered && isSelected && !isCorrect && (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {selectedOption !== null && (
            <div className="p-4 rounded-lg bg-stone-50 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 space-y-3">
              <div className="text-xs font-semibold text-stone-800 dark:text-slate-100">
                {selectedOption === question.correctIndex
                  ? lang === 'en'
                    ? 'Correct'
                    : 'सही उत्तर'
                  : lang === 'en'
                  ? 'Incorrect'
                  : 'गलत उत्तर'}
              </div>
              <p className="text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                {question.explanation[lang]}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <a
                  href={question.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-sky-400 hover:underline"
                >
                  <span>
                    {lang === 'en' ? 'Source:' : 'स्रोत:'} {question.sourceName}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleNext}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white dark:bg-sky-500 dark:text-slate-950 hover:bg-blue-800 dark:hover:bg-sky-400 transition-colors cursor-pointer"
                >
                  {currentIdx + 1 >= total
                    ? lang === 'en'
                      ? 'Finish Quiz'
                      : 'नतिजा हेर्नुहोस्'
                    : lang === 'en'
                    ? 'Next Question'
                    : 'अर्को प्रश्न'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
