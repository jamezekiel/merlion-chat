import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle2, Lock, AlertTriangle, LogOut, Camera, ImagePlus, Trash2 } from 'lucide-react';
import { AVATAR_COLORS, BANNER_COLORS } from '../data/constants';
import { getTwoInitials, checkMessageViolation, compressImageFile } from '../utils/helpers';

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
  const [editAvatarPhoto, setEditAvatarPhoto] = useState(currentUser.avatarPhoto || "");
  const [editBannerPhoto, setEditBannerPhoto] = useState(currentUser.bannerPhoto || "");

  const [savedToast, setSavedToast] = useState(false);
  const [filterAlert, setFilterAlert] = useState(false);

  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);

  useEffect(() => {
    setEditDisplayName(currentUser.displayName);
    setEditBio(currentUser.bio);
    setEditAvatarColor(currentUser.avatarColor);
    setEditBannerTheme(currentUser.bannerTheme);
    setEditAvatarPhoto(currentUser.avatarPhoto || "");
    setEditBannerPhoto(currentUser.bannerPhoto || "");
  }, [currentUser]);

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file, 200, 0.72);
    if (compressed) setEditAvatarPhoto(compressed);
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file, 720, 0.72);
    if (compressed) setEditBannerPhoto(compressed);
  };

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
      bannerTheme: editBannerTheme,
      avatarPhoto: editAvatarPhoto,
      bannerPhoto: editBannerPhoto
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
      {/* Profile Banner (Uploaded Photo or Gradient Fallback) */}
      <div className={`h-36 bg-linear-to-r ${editBannerTheme} relative overflow-hidden group`}>
        {editBannerPhoto && (
          <img
            src={editBannerPhoto}
            alt="Profile Banner"
            className="w-full h-full object-cover"
          />
        )}

        {/* Banner Photo Controls */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <input
            ref={bannerInputRef}
            type="file"
            accept="image/*"
            onChange={handleBannerUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => bannerInputRef.current?.click()}
            className="px-3 py-1.5 rounded-xl bg-black/55 hover:bg-black/75 text-white text-xs font-semibold flex items-center gap-1.5 backdrop-blur-xs transition cursor-pointer"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>{t.uploadBannerPhoto}</span>
          </button>

          {editBannerPhoto && (
            <button
              type="button"
              onClick={() => setEditBannerPhoto("")}
              className="p-1.5 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white transition cursor-pointer"
              title={t.removePhoto}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="px-6 pb-6">
        <div className="flex items-end justify-between -mt-12 mb-4 gap-2">
          {/* Profile Avatar (Uploaded Compressed Photo or 2-Letter Initials Fallback) */}
          <div className="relative shrink-0">
            {editAvatarPhoto ? (
              <img
                src={editAvatarPhoto}
                alt={currentUser.displayName}
                className={`w-24 h-24 rounded-2xl object-cover border-4 relative z-10 ${
                  darkMode ? "border-slate-900" : "border-white"
                } shadow-md`}
              />
            ) : (
              <div
                className={`w-24 h-24 rounded-2xl ${editAvatarColor} border-4 relative z-10 ${
                  darkMode ? "border-slate-900" : "border-white"
                } flex items-center justify-center text-white text-3xl font-extrabold shadow-md`}
              >
                {getTwoInitials(currentUser.fullName)}
              </div>
            )}

            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="absolute -bottom-1.5 -right-1.5 z-20 p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition cursor-pointer"
              title={t.uploadProfilePhoto}
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-right">
            <span className="block text-xs font-semibold">
              {currentUser.fullName} ({currentUser.blockSection})
            </span>
            {editAvatarPhoto && (
              <button
                type="button"
                onClick={() => setEditAvatarPhoto("")}
                className="text-[11px] text-rose-500 hover:underline mt-0.5 cursor-pointer"
              >
                {t.removePhoto}
              </button>
            )}
          </div>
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
          {/* Avatar Fallback Color Picker */}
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

          {/* Banner Fallback Gradient Picker */}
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

          {/* Locked Student ID & Block Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">
                <span>{t.studentId}</span>
                <span className="flex items-center gap-1 text-[10px] normal-case">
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
                <span>{t.blockSection}</span>
                <span className="flex items-center gap-1 text-[10px] normal-case">
                  <Lock className="w-3 h-3" /> Locked
                </span>
              </label>
              <input
                type="text"
                value={currentUser.blockSection || "N/A"}
                disabled
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono opacity-60 cursor-not-allowed ${
                  darkMode
                    ? "bg-slate-800/40 border-slate-800"
                    : "bg-slate-100 border-slate-200"
                }`}
              />
            </div>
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
