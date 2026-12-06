import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Lock } from 'lucide-react';
import { COLLEGE_DEPARTMENTS } from '../data/constants';

export default function LoginScreen({
  darkMode,
  lang,
  t,
  lockedIdentity,
  onLoginSuccess
}) {
  const [loginName, setLoginName] = useState("");
  const [loginStudentId, setLoginStudentId] = useState(lockedIdentity?.studentId || "");
  const [loginCollege, setLoginCollege] = useState(lockedIdentity?.college || "");
  const [loginRole, setLoginRole] = useState("Member");
  const [adminCode, setAdminCode] = useState("");
  const [agreedRules, setAgreedRules] = useState(false);
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    if (lockedIdentity) {
      setLoginStudentId(lockedIdentity.studentId);
      setLoginCollege(lockedIdentity.college);
    }
  }, [lockedIdentity]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoginError("");

    const effectiveStudentId = lockedIdentity ? lockedIdentity.studentId : loginStudentId.trim();
    const effectiveCollege = lockedIdentity ? lockedIdentity.college : loginCollege;

    if (!loginName.trim() || !effectiveStudentId || !effectiveCollege) {
      setLoginError(
        lang === "EN"
          ? "Please complete your Full Name, Student ID, and College Department."
          : "Pakisagutan ang Buong Pangalan, Student ID, at Kolehiyo."
      );
      return;
    }

    if (loginRole === "Admin" && adminCode.trim() !== "UDM.ADMIN!PASSCODE") {
      setLoginError(
        lang === "EN"
          ? "Invalid Admin Passcode. Use 'UDM.ADMIN!PASSCODE' for demo access."
          : "Maling Admin Passcode. Gamitin ang 'UDM.ADMIN!PASSCODE' para sa demo."
      );
      return;
    }

    if (!agreedRules) {
      setLoginError(
        lang === "EN"
          ? "You must agree to the UDM Chat-Friendly Rules before entering."
          : "Kailangan mong sumang-ayon sa Patakaran ng UDM Chat bago pumasok."
      );
      return;
    }

    onLoginSuccess({
      fullName: loginName.trim(),
      studentId: effectiveStudentId,
      college: effectiveCollege,
      role: loginRole
    });
  };

  return (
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

        {lockedIdentity && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs flex items-start gap-2">
            <Lock className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t.lockedSessionNotice}</span>
          </div>
        )}

        {loginError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-sm flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{loginError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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

          {/* Student ID (Locked if re-logging in) */}
          <div>
            <label className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
              <span>{t.studentId}</span>
              {lockedIdentity && (
                <span className="flex items-center gap-1 text-[11px] text-amber-500 normal-case">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </label>
            <input
              type="text"
              value={loginStudentId}
              disabled={Boolean(lockedIdentity)}
              onChange={(e) => setLoginStudentId(e.target.value)}
              placeholder={t.studentIdPlaceholder}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                lockedIdentity
                  ? darkMode
                    ? "bg-slate-800/40 border-slate-800 text-slate-400 cursor-not-allowed font-mono"
                    : "bg-slate-200/70 border-slate-200 text-slate-500 cursor-not-allowed font-mono"
                  : darkMode
                  ? "bg-slate-800 border-slate-700 text-white focus:ring-2 focus:ring-emerald-500"
                  : "bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-emerald-500"
              }`}
            />
          </div>

          {/* College Department (Locked if re-logging in) */}
          <div>
            <label className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
              <span>{t.collegeDept}</span>
              {lockedIdentity && (
                <span className="flex items-center gap-1 text-[11px] text-amber-500 normal-case">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              )}
            </label>
            <select
              value={loginCollege}
              disabled={Boolean(lockedIdentity)}
              onChange={(e) => setLoginCollege(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none ${
                lockedIdentity
                  ? darkMode
                    ? "bg-slate-800/40 border-slate-800 text-slate-400 cursor-not-allowed"
                    : "bg-slate-200/70 border-slate-200 text-slate-500 cursor-not-allowed"
                  : darkMode
                  ? "bg-slate-800 border-slate-700 text-white focus:ring-2 focus:ring-emerald-500"
                  : "bg-slate-50 border-slate-300 text-slate-900 focus:ring-2 focus:ring-emerald-500"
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

          {loginRole === "Admin" && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-amber-500 mb-1">
                {t.adminPasscode}
              </label>
              <input
                type="password"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="ONLY ADMIN CAN ACCESS!"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-amber-500 ${
                  darkMode
                    ? "bg-slate-800 border-amber-500/40 text-white"
                    : "bg-amber-50/50 border-amber-300 text-slate-900"
                }`}
              />
            </div>
          )}

          <label className="flex items-start gap-3 pt-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreedRules}
              onChange={(e) => setAgreedRules(e.target.checked)}
              className="mt-1 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span className="text-xs leading-relaxed opacity-85">{t.rulesLabel}</span>
          </label>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md transition cursor-pointer"
          >
            {t.enterChat}
          </button>
        </form>
      </div>
    </main>
  );
}
