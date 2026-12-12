import React, { useState, useRef, useEffect } from 'react';
import { GLOSSARY_TERMS, Language } from '../data/economyData';
import { EDUCATION_GLOSSARY_TERMS } from '../data/extendedData';

const ALL_GLOSSARY = {
  ...GLOSSARY_TERMS,
  ...EDUCATION_GLOSSARY_TERMS,
};

export type GlossaryKey = keyof typeof ALL_GLOSSARY | string;

interface GlossaryTermProps {
  termKey: GlossaryKey;
  lang: Language;
  children?: React.ReactNode;
}

export const GlossaryTerm: React.FC<GlossaryTermProps> = ({ termKey, lang, children }) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const entry = ALL_GLOSSARY[termKey as keyof typeof ALL_GLOSSARY];

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  if (!entry) return <>{children}</>;

  return (
    <span ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        aria-expanded={open}
        className="inline underline decoration-dotted decoration-[#DC143C] dark:decoration-[#F2B705] underline-offset-4 font-medium text-[#003893] dark:text-[#F2B705] hover:text-[#DC143C] dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#003893] cursor-help transition-colors"
      >
        {children ?? entry.term[lang]}
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 sm:w-80 p-3.5 rounded-lg bg-white dark:bg-slate-900 border-2 border-[#003893] dark:border-slate-700 shadow-xl text-left pointer-events-auto"
        >
          <span className="block text-xs font-semibold text-[#DC143C] dark:text-[#F2B705] mb-1">
            {entry.term[lang]}
          </span>
          <span className="block text-xs leading-relaxed text-neutral-700 dark:text-slate-300 mb-1.5">
            {entry.definition[lang]}
          </span>
          <span className="block text-[11px] leading-snug text-neutral-500 dark:text-slate-400">
            {entry.example[lang]}
          </span>
          <span className="block mt-2 pt-1.5 border-t border-neutral-200 dark:border-slate-800 text-[11px] text-neutral-500 dark:text-slate-400">
            {lang === 'en' ? 'Source' : 'स्रोत'}: {entry.sourceName}
          </span>
        </span>
      )}
    </span>
  );
};
