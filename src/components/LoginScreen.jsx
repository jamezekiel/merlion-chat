import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, X, ShieldCheck } from 'lucide-react';
import { COLLEGE_DEPARTMENTS, CHAT_RULES_LIST } from '../data/constants';

export default function LoginScreen({ darkMode, lang, t, onLoginSuccess }) {
  const [loginName, setLoginName] = useState("");
  const [loginStudentId, setLoginStudentId] = useState("");
  const [loginBlockSection, setLoginBlockSection] = useState("");
  const [loginCollege, setLoginCollege] = useState("");
  const [loginRole, setLoginRole] = useState("Member");
  const [adminCode, setAdminCode] = useState("");
  const [agreedRules, setAgreedRules] = useState(false);

  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setLoginError("");

    if (
      !loginName.trim() ||
      !loginStudentId.trim() ||
      !loginBlockSection.trim() ||
      !loginCollege
    ) {
      setLoginError(
        lang === "EN"
          ? "Please complete your Name, Student ID, Block Section, and College Department."
          : "Pakisagutan ang Pangalan, Student ID, Block Section, at Kolehiyo."
      );
      return;
    }

    const expectedAdminCode = import.meta.env.VITE_ADMIN_PASSCODE || "UDM.ADMIN!PASSCODE";
    if (loginRole === "Admin" && adminCode.trim() !== expectedAdminCode) {
      setLoginError(
        lang === "EN"
          ? "Invalid Admin Passcode. Access denied."
          : "Maling Admin Passcode. Hindi pinapayagan ang pagpasok."
      );
      return;
    }

    if (!agreedRules) {
      setLoginError(
        lang === "EN"
          ? "You must agree to the UDM Merlion Sanctuary Rules before entering."
          : "Kailangan mong sumang-ayon sa Mga Patakaran ng Merlion Sanctuary bago pumasok."
      );
      return;
    }

    setSubmitting(true);
    try {
      const serverError = await onLoginSuccess({
        fullName: loginName.trim(),
        studentId: loginStudentId.trim(),
        blockSection: loginBlockSection.trim().toUpperCase(),
        college: loginCollege,
        role: loginRole
      });

      if (serverError) {
        setLoginError(serverError);
      }
    } catch (err) {
      setLoginError(err?.message || "Connection error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between">
      <main className="flex-1 flex items-center justify-center p-4">
        <div
          className={`w-full max-w-lg rounded-2xl border p-6 sm:p-8 shadow-xl ${
            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t.chatFriendlyBadge}
            </span>
            <h2 className="text-2xl font-bold">{t.loginTitle}</h2>
            <p className="text-sm opacity-75 mt-1">{t.loginDesc}</p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name (Alias / First Name Only) */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
                {t.fullName}
              </label>
              <input
                type="text"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                placeholder={t.fullNamePlaceholder}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-slate-50 border-slate-300 text-slate-900"
                }`}
              />
            </div>

            {/* Student ID + Block Section Side-by-Side */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
                  {t.studentId}
                </label>
                <input
                  type="text"
                  value={loginStudentId}
                  onChange={(e) => setLoginStudentId(e.target.value)}
                  placeholder={t.studentIdPlaceholder}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono outline-none focus:ring-2 focus:ring-emerald-500 ${
                    darkMode
                      ? "bg-slate-800 border-slate-700 text-white"
                      : "bg-slate-50 border-slate-300 text-slate-900"
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
                  {t.blockSection}
                </label>
                <input
                  type="text"
                  value={loginBlockSection}
                  onChange={(e) => setLoginBlockSection(e.target.value)}
                  placeholder={t.blockSectionPlaceholder}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono uppercase outline-none focus:ring-2 focus:ring-emerald-500 ${
                    darkMode
                      ? "bg-slate-800 border-slate-700 text-white"
                      : "bg-slate-50 border-slate-300 text-slate-900"
                  }`}
                />
              </div>
            </div>

            {/* College Department */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
                {t.collegeDept}
              </label>
              <select
                value={loginCollege}
                onChange={(e) => setLoginCollege(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-slate-50 border-slate-300 text-slate-900"
                }`}
              >
                <option value="">{t.selectCollege}</option>
                {COLLEGE_DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Account Role */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
                {t.roleLabel}
              </label>
              <select
                value={loginRole}
                onChange={(e) => setLoginRole(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-slate-50 border-slate-300 text-slate-900"
                }`}
              >
                <option value="Member">{t.memberRole}</option>
                <option value="Admin">{t.adminRole}</option>
              </select>
            </div>

            {/* Hidden Admin Passcode Input */}
            {loginRole === "Admin" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-amber-500 mb-1">
                  {t.adminPasscode}
                </label>
                <input
                  type="password"
                  value={adminCode}
                  onChange={(e) => setAdminCode(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-amber-500 ${
                    darkMode
                      ? "bg-slate-800 border-amber-500/40 text-white"
                      : "bg-amber-50/50 border-amber-300 text-slate-900"
                  }`}
                />
              </div>
            )}

            {/* Rules Agreement Checkbox + Hyperlink Pop-up Trigger */}
            <div className="flex items-start gap-3 pt-2">
              <input
                id="rules-checkbox"
                type="checkbox"
                checked={agreedRules}
                onChange={(e) => setAgreedRules(e.target.checked)}
                className="mt-1 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
              />
              <span className="text-xs leading-relaxed opacity-90">
                <label htmlFor="rules-checkbox" className="cursor-pointer select-none">
                  {t.rulesPrefix}{" "}
                </label>
                <button
                  type="button"
                  onClick={() => setRulesModalOpen(true)}
                  className="text-emerald-600 dark:text-emerald-400 font-semibold underline hover:text-emerald-500 cursor-pointer"
                >
                  {t.rulesLinkText}
                </button>
                .
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm shadow-md transition cursor-pointer"
            >
              {submitting ? t.enteringChat : t.enterChat}
            </button>
          </form>
        </div>
      </main>

      {/* Login Screen Footer for Merlion Sanctuary Chat */}
      <footer
        className={`py-3.5 px-4 text-center text-xs border-t ${
          darkMode
            ? "bg-slate-900/60 border-slate-800/80 text-slate-400"
            : "bg-white/80 border-slate-200 text-slate-500"
        }`}
      >
        <p className="font-medium">{t.footerText}</p>
      </footer>

      {/* Numbered Rules Agreement Pop-up Modal */}
      {rulesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div
            className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
              darkMode
                ? "bg-slate-900 border-emerald-500/40 text-white"
                : "bg-white border-emerald-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                <ShieldCheck className="w-5 h-5" />
                <h3>{t.rulesModalTitle}</h3>
              </div>
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-500/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ol className="list-decimal list-inside space-y-2.5 text-xs sm:text-sm leading-relaxed opacity-90">
              {CHAT_RULES_LIST[lang].map((rule, idx) => (
                <li key={idx}>{rule}</li>
              ))}
            </ol>

            <button
              type="button"
              onClick={() => {
                setAgreedRules(true);
                setRulesModalOpen(false);
              }}
              className="mt-5 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
            >
              {lang === "EN" ? "I Understand & Agree" : "Naiintindihan Ko at Sumasang-ayon"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
