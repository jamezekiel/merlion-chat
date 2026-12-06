import React from 'react';
import { Sun, Moon, Globe } from 'lucide-react';

export default function TopBar({
  darkMode,
  setDarkMode,
  lang,
  setLang,
  t,
  currentUser,
  onlineCount
}) {
  return (
    <header
      className={`sticky top-0 z-40 border-b px-4 sm:px-6 py-2.5 transition-colors ${
        darkMode
          ? "bg-slate-900/95 border-slate-800 text-slate-100"
          : "bg-white/95 border-emerald-100 text-slate-800"
      } backdrop-blur`}
    >
      <div className="w-full flex items-center justify-between gap-2">
        {/* UDM Branding (Aligned with Global Chat on Left) */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-linear-to-br from-emerald-600 to-amber-500 flex items-center justify-center text-white text-xs sm:text-sm font-extrabold shadow-sm shrink-0">
            UDM
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-sm sm:text-lg leading-tight tracking-tight truncate">
              {t.uniTitle}
            </h1>
            {currentUser ? (
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="truncate">
                  {onlineCount} {t.onlineStudents}
                </span>
              </div>
            ) : (
              <p className="text-[11px] sm:text-xs opacity-70 truncate">{t.uniSubtitle}</p>
            )}
          </div>
        </div>

        {/* Aligned EN/FIL & Dark/Light Mode Buttons (Aligned with Dashboard/Menu on Right) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === "EN" ? "FIL" : "EN"))}
            className={`h-9 px-2.5 sm:px-3 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
              darkMode
                ? "bg-slate-800 border-slate-700 hover:bg-slate-700 text-amber-400"
                : "bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-emerald-800"
            }`}
            title="Switch Language (EN / FIL)"
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === "EN" ? "EN | FIL" : "FIL | EN"}</span>
          </button>

          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            className={`w-9 h-9 rounded-xl border inline-flex items-center justify-center shrink-0 transition cursor-pointer ${
              darkMode
                ? "bg-slate-800 border-slate-700 hover:bg-slate-700 text-amber-400"
                : "bg-slate-100 border-slate-200 hover:bg-slate-200 text-slate-700"
            }`}
            aria-label="Toggle Dark or Light Mode"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
