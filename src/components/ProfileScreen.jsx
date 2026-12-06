import React, { useState, useEffect } from 'react';
import { CheckCircle2, Lock, AlertTriangle, LogOut } from 'lucide-react';
import { AVATAR_COLORS, BANNER_COLORS } from '../data/constants';
import { getTwoInitials, checkMessageViolation } from '../utils/helpers';

export default function ProfileScreen({
  darkMode,
  t,
  currentUser,
  onUpdateProfile,
  onLogout
}) {
  const [editDisplayName, setEditDisplayName] = useState(currentUser.displayName);
  const [editBio, setEditBio] = useState(currentUser.bio);
  const [editAvatarColor, setEditAvatarColor] = useState(currentUser.avatarColor);
  const [editBannerTheme, setEditBannerTheme] = useState(currentUser.bannerTheme);
  const [savedToast, setSavedToast] = useState(false);
  const [filterAlert, setFilterAlert] = useState(false);

  useEffect(() => {
    setEditDisplayName(currentUser.displayName);
    setEditBio(currentUser.bio);
    setEditAvatarColor(currentUser.avatarColor);
    setEditBannerTheme(currentUser.bannerTheme);
  }, [currentUser]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (checkMessageViolation(editDisplayName) || checkMessageViolation(editBio)) {
      setFilterAlert(true);
      setTimeout(() => setFilterAlert(false), 4000);
      return;
    }

    onUpdateProfile({
      displayName: editDisplayName.trim() || currentUser.fullName,
      bio: editBio.trim(),
      avatarColor: editAvatarColor,
      bannerTheme: editBannerTheme
    });

    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 3000);
  };

  return (
    <div
      className={`max-w-2xl w-full mx-auto rounded-2xl border overflow-hidden shadow-sm ${
        darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
      }`}
    >
      <div className={`h-32 bg-linear-to-r ${editBannerTheme}`} />

      <div className="px-6 pb-6">
        <div className="flex items-end justify-between -mt-12 mb-4 gap-2">
          <div
            className={`w-24 h-24 rounded-2xl ${editAvatarColor} border-4 ${
              darkMode ? "border-slate-900" : "border-white"
            } flex items-center justify-center text-white text-3xl font-extrabold shadow-md shrink-0`}
          >
            {getTwoInitials(currentUser.fullName)}
          </div>
          <span className="text-xs opacity-65 text-right">
            {currentUser.fullName} ({getTwoInitials(currentUser.fullName)})
          </span>
        </div>

        {savedToast && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.savedToast}</span>
          </div>
        )}

        {filterAlert && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-500 text-xs font-medium flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{t.blockedWarning}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider opacity-80 mb-2">
              {t.profileColor}
            </label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_COLORS.map((c) => (
                <button
                  type="button"
                  key={c.name}
                  onClick={() => setEditAvatarColor(c.bg)}
                  className={`w-8 h-8 rounded-full ${c.bg} transition transform cursor-pointer ${
                    editAvatarColor === c.bg
                      ? "ring-2 ring-offset-2 ring-emerald-500 scale-110"
                      : "opacity-75 hover:opacity-100"
                  }`}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider opacity-80 mb-2">
              {t.bannerTheme}
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {BANNER_COLORS.map((grad) => (
                <button
                  type="button"
                  key={grad}
                  onClick={() => setEditBannerTheme(grad)}
                  className={`h-8 rounded-lg bg-linear-to-r ${grad} transition cursor-pointer ${
                    editBannerTheme === grad
                      ? "ring-2 ring-offset-2 ring-emerald-500"
                      : "opacity-75 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
              {t.displayName}
            </label>
            <input
              type="text"
              value={editDisplayName}
              onChange={(e) => setEditDisplayName(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${
                darkMode
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            />
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">
              <span>{t.studentId}</span>
              <span className="flex items-center gap-1 text-[11px] normal-case">
                <Lock className="w-3 h-3" /> {t.unchangeableHint}
              </span>
            </label>
            <input
              type="text"
              value={currentUser.studentId}
              disabled
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono opacity-60 cursor-not-allowed ${
                darkMode
                  ? "bg-slate-800/40 border-slate-800"
                  : "bg-slate-100 border-slate-200"
              }`}
            />
          </div>

          <div>
            <label className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">
              <span>{t.collegeDept}</span>
              <span className="flex items-center gap-1 text-[11px] normal-case">
                <Lock className="w-3 h-3" /> {t.unchangeableHint}
              </span>
            </label>
            <input
              type="text"
              value={currentUser.college}
              disabled
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm opacity-60 cursor-not-allowed ${
                darkMode
                  ? "bg-slate-800/40 border-slate-800"
                  : "bg-slate-100 border-slate-200"
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
              {t.bio}
            </label>
            <textarea
              rows={3}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              placeholder={t.bioPlaceholder}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none resize-none focus:ring-2 focus:ring-emerald-500 ${
                darkMode
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            />
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition cursor-pointer"
            >
              {t.saveProfile}
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="w-full py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-500 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.logout}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
