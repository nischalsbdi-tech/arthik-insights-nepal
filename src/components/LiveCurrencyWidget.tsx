import React, { useEffect, useState } from 'react';
import { RefreshCw, ArrowLeftRight, ExternalLink } from 'lucide-react';
import { fetchExchangeRates } from '../services/exchangeRate.js';
import { Language } from '../data/economyData';

interface LiveCurrencyWidgetProps {
  lang: Language;
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'AUD', 'JPY', 'AED'] as const;

export const LiveCurrencyWidget: React.FC<LiveCurrencyWidgetProps> = ({ lang }) => {
  const [data, setData] = useState<{
    rates: Record<string, number | null>;
    timeLastUpdateUtc: string;
    sourceName: string;
    sourceUrl: string;
    updatedAt: string;
    isSampleFallback: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState<string>('100');
  const [selectedCurrency, setSelectedCurrency] = useState<string>('USD');

  const loadRates = async () => {
    setLoading(true);
    const res = await fetchExchangeRates();
    setData(res);
    setLoading(false);
  };

  useEffect(() => {
    loadRates();
  }, []);

  const nprPerUsd = data?.rates?.NPR ?? 134.5;
  const selectedPerUsd = data?.rates?.[selectedCurrency] ?? 1;
  const nprPerSelected = selectedPerUsd ? nprPerUsd / selectedPerUsd : nprPerUsd;
  const parsedAmount = Number(amount) || 0;
  const convertedNpr = parsedAmount * nprPerSelected;

  return (
    <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-neutral-200 dark:border-slate-800 pb-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-slate-400">
            <span>{lang === 'en' ? 'Live NPR Exchange Rate' : 'प्रत्यक्ष नेरु विनिमय दर'}</span>
            {data?.isSampleFallback && (
              <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 font-medium">
                {lang === 'en' ? 'Using sample data' : 'नमूना तथ्याङ्क'}
              </span>
            )}
          </div>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-semibold font-mono-tabular text-[#DC143C] dark:text-[#F2B705]">
              {loading ? '—' : `NPR ${nprPerUsd.toFixed(2)}`}
            </span>
            <span className="text-xs font-medium text-neutral-500 dark:text-slate-400">
              = 1 USD
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={loadRates}
          disabled={loading}
          aria-label={lang === 'en' ? 'Refresh exchange rates' : 'विनिमय दर ताजा पार्नुहोस्'}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#003893]/30 dark:border-slate-700 text-[#003893] dark:text-slate-200 hover:bg-neutral-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{lang === 'en' ? 'Refresh' : 'ताजा पार्नुहोस्'}</span>
        </button>
      </div>

      {/* Quick Converter */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-4">
          <label
            htmlFor="fx-amount"
            className="block text-[11px] font-medium text-neutral-500 dark:text-slate-400 mb-1"
          >
            {lang === 'en' ? 'Amount' : 'रकम'}
          </label>
          <input
            id="fx-amount"
            type="number"
            min="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg bg-neutral-50 dark:bg-slate-800 border border-neutral-200 dark:border-slate-700 text-neutral-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#003893]"
          />
        </div>

        <div className="sm:col-span-3">
          <label
            htmlFor="fx-currency"
            className="block text-[11px] font-medium text-neutral-500 dark:text-slate-400 mb-1"
          >
            {lang === 'en' ? 'Currency' : 'मुद्रा'}
          </label>
          <select
            id="fx-currency"
            value={selectedCurrency}
            onChange={(e) => setSelectedCurrency(e.target.value)}
            className="w-full px-3 py-2 text-sm font-medium rounded-lg bg-neutral-50 dark:bg-slate-800 border border-neutral-200 dark:border-slate-700 text-neutral-900 dark:text-slate-100"
          >
            {CURRENCIES.map((cur) => (
              <option key={cur} value={cur} disabled={data?.rates?.[cur] == null}>
                {cur}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-5 p-2.5 rounded-lg bg-neutral-50 dark:bg-slate-800/70 border border-neutral-200 dark:border-slate-700 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-neutral-500 dark:text-slate-400">
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#003893] dark:text-[#F2B705]" aria-hidden="true" />
            <span>NPR</span>
          </span>
          <span className="text-base font-semibold font-mono-tabular text-neutral-900 dark:text-white">
            {convertedNpr.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Multi-currency reference row */}
      <div className="flex flex-wrap gap-3 pt-1 text-xs font-mono-tabular text-neutral-600 dark:text-slate-300">
        {(['EUR', 'GBP', 'INR', 'AUD', 'JPY', 'AED'] as const).map((cur) => {
          const perUsd = data?.rates?.[cur];
          if (!perUsd) return null;
          const nprRate = nprPerUsd / perUsd;
          return (
            <span key={cur} className="px-2 py-1 rounded bg-neutral-100 dark:bg-slate-800">
              1 {cur} = {nprRate.toFixed(cur === 'JPY' ? 2 : 1)} NPR
            </span>
          );
        })}
      </div>

      {/* Attribution & Last updated */}
      <div className="pt-2 border-t border-neutral-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-slate-400">
        <a
          href={data?.sourceUrl || 'https://www.exchangerate-api.com'}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#003893] dark:text-[#F2B705] hover:underline"
        >
          <span>Source: {data?.sourceName || 'ExchangeRate-API'}</span>
          <ExternalLink className="w-3 h-3" aria-hidden="true" />
        </a>
        <span>
          {lang === 'en' ? 'Last updated:' : 'पछिल्लो अद्यावधिक:'}{' '}
          {data?.timeLastUpdateUtc || '—'}
        </span>
      </div>
    </div>
  );
};
