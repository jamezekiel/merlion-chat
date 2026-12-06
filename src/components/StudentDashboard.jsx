import React, { useState } from 'react';
import { Search, X, Flag, CheckCircle2, Vote } from 'lucide-react';
import { REPORT_REASONS } from '../data/constants';
import { getTwoInitials } from '../utils/helpers';

const ADMIN_POLL_REASONS = {
  EN: [
    "Abusing Admin ban or mute powers",
    "Disrespectful or harassing behavior in chat",
    "Unfairly deleting messages or ignoring rules",
    "Impersonating staff or spreading false info"
  ],
  FIL: [
    "Pag-abuso sa kapangyarihan bilang Admin",
    "Bastusin o panggigipit sa Global Chat",
    "Hindi patas na pagbura ng mensahe",
    "Pagpapanggap o pagpapakalat ng maling impormasyon"
  ]
};

export default function StudentDashboard({
  darkMode,
  lang,
  t,
  currentUser,
  users,
  onReportUser,
  onStartAdminPoll
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectedUserId, setInspectedUserId] = useState(null);

  const [isReporting, setIsReporting] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState([]);
  const [otherReason, setOtherReason] = useState("");

  const [isPollingAdmin, setIsPollingAdmin] = useState(false);
  const [pollReasons, setPollReasons] = useState([]);
  const [pollOtherReason, setPollOtherReason] = useState("");

  const [actionToast, setActionToast] = useState("");
  const [errorToast, setErrorToast] = useState("");

  const isViewerAdmin = currentUser?.role === "Admin";

  // Always read the latest user object from `users` so live photo/banner updates reflect immediately
  const inspectedUser = users.find((u) => u.id === inspectedUserId) || null;

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase();
    const matchesPublic =
      u.fullName.toLowerCase().includes(q) ||
      u.displayName.toLowerCase().includes(q) ||
      (u.blockSection || "").toLowerCase().includes(q) ||
      u.college.toLowerCase().includes(q);
    const matchesId = isViewerAdmin && u.studentId.toLowerCase().includes(q);
    return matchesPublic || matchesId;
  });

  const openProfileModal = (student) => {
    setInspectedUserId(student.id);
    setIsReporting(false);
    setIsPollingAdmin(false);
    setSelectedReasons([]);
    setOtherReason("");
    setPollReasons([]);
    setPollOtherReason("");
  };

  const toggleReasonCheckbox = (reason) => {
    setSelectedReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
    );
  };

  const togglePollReasonCheckbox = (reason) => {
    setPollReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
    );
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!inspectedUser || inspectedUser.role === "Admin") return;
    if (selectedReasons.length === 0 && !otherReason.trim()) return;

    onReportUser({
      targetUser: inspectedUser,
      reasons: selectedReasons,
      otherReason: otherReason.trim()
    });

    setIsReporting(false);
    setSelectedReasons([]);
    setOtherReason("");
    setInspectedUserId(null);
    setActionToast(t.reportSubmittedToast);
    setTimeout(() => setActionToast(""), 3500);
  };

  const handlePollSubmit = async (e) => {
    e.preventDefault();
    if (!inspectedUser || inspectedUser.role !== "Admin") return;
    if (pollReasons.length === 0 && !pollOtherReason.trim()) return;

    const pollError = await onStartAdminPoll({
      targetAdmin: inspectedUser,
      reasons: pollReasons,
      otherReason: pollOtherReason.trim()
    });

    if (pollError) {
      setErrorToast(`Poll Error: ${pollError}`);
      setTimeout(() => setErrorToast(""), 4500);
      return;
    }

    setIsPollingAdmin(false);
    setPollReasons([]);
    setPollOtherReason("");
    setInspectedUserId(null);
    setActionToast(t.pollStartedToast);
    setTimeout(() => setActionToast(""), 3500);
  };

  return (
    <div className="space-y-4">
      {actionToast && (
        <div className="p-3 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionToast}</span>
        </div>
      )}

      {errorToast && (
        <div className="p-3 rounded-xl bg-rose-600 text-white text-xs font-semibold shadow-md">
          {errorToast}
        </div>
      )}

      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-3.5 opacity-50" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchStudent}
          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${
            darkMode
              ? "bg-slate-900 border-slate-800 text-white"
              : "bg-white border-slate-200 text-slate-900"
          }`}
        />
      </div>

      {/* Student Cards Grid (Shows Live Avatar Photo & Banner Photo) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map((student) => (
          <div
            key={student.id}
            className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition hover:shadow-md ${
              darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div>
              {/* Mini Card Banner (Uploaded Photo or Gradient Theme) */}
              <div className={`h-16 bg-linear-to-r ${student.bannerTheme} relative overflow-hidden`}>
                {student.bannerPhoto && (
                  <img
                    src={student.bannerPhoto}
                    alt={`${student.displayName} banner`}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="px-4 pb-4">
                <div className="flex items-end gap-3 -mt-6 relative z-10">
                  {student.avatarPhoto ? (
                    <img
                      src={student.avatarPhoto}
                      alt={student.displayName}
                      className={`w-12 h-12 rounded-xl object-cover shrink-0 border-2 shadow-xs ${
                        darkMode ? "border-slate-900" : "border-white"
                      }`}
                    />
                  ) : (
                    <div
                      className={`w-12 h-12 rounded-xl ${student.avatarColor} text-white font-extrabold flex items-center justify-center shrink-0 border-2 ${
                        darkMode ? "border-slate-900" : "border-white"
                      }`}
                    >
                      {getTwoInitials(student.fullName)}
                    </div>
                  )}

                  <div className="min-w-0 pb-0.5">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-sm truncate">{student.displayName}</h3>
                      {student.role === "Admin" && (
                        <span className="px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-500/20 text-amber-500">
                          ADMIN
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono opacity-75">
                      {student.blockSection || "No Block"}
                      {isViewerAdmin ? ` • ${student.studentId}` : ""}
                    </p>
                  </div>
                </div>

                <p className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  {student.college}
                </p>
                <p className="mt-1.5 text-xs opacity-75 line-clamp-2">{student.bio}</p>
              </div>
            </div>

            <div className="px-4 pb-4">
              <button
                onClick={() => openProfileModal(student)}
                className={`w-full py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  darkMode
                    ? "border-slate-700 hover:bg-slate-800"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                {t.viewProfile}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Read-Only Student Profile Modal + Report / Admin Ban Poll Drawer */}
      {inspectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto">
          <div
            className={`w-full max-w-md rounded-2xl border overflow-hidden shadow-2xl my-auto ${
              darkMode
                ? "bg-slate-900 border-slate-800 text-white"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className={`h-28 bg-linear-to-r ${inspectedUser.bannerTheme} relative overflow-hidden`}>
              {inspectedUser.bannerPhoto && (
                <img
                  src={inspectedUser.bannerPhoto}
                  alt="Profile Banner"
                  className="w-full h-full object-cover"
                />
              )}
              <button
                onClick={() => setInspectedUserId(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 pb-6">
              <div className="flex items-end justify-between">
                {inspectedUser.avatarPhoto ? (
                  <img
                    src={inspectedUser.avatarPhoto}
                    alt={inspectedUser.displayName}
                    className={`-mt-10 w-20 h-20 rounded-2xl object-cover border-4 relative z-10 ${
                      darkMode ? "border-slate-900" : "border-white"
                    } shadow-md`}
                  />
                ) : (
                  <div
                    className={`-mt-10 w-20 h-20 rounded-2xl ${inspectedUser.avatarColor} border-4 relative z-10 ${
                      darkMode ? "border-slate-900" : "border-white"
                    } flex items-center justify-center text-white text-2xl font-extrabold shadow-md`}
                  >
                    {getTwoInitials(inspectedUser.fullName)}
                  </div>
                )}

                {inspectedUser.id !== currentUser.id && (
                  <>
                    {inspectedUser.role === "Admin" ? (
                      <button
                        type="button"
                        onClick={() => {
                          setIsPollingAdmin((prev) => !prev);
                          setIsReporting(false);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-500 hover:bg-amber-500/25 text-xs font-semibold transition cursor-pointer"
                      >
                        <Vote className="w-3.5 h-3.5" />
                        <span>{t.pollBanAdmin}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsReporting((prev) => !prev);
                          setIsPollingAdmin(false);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-xs font-semibold transition cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" />
                        <span>{t.reportUser}</span>
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="mt-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold">{inspectedUser.displayName}</h3>
                  {inspectedUser.role === "Admin" && (
                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500/20 text-amber-500">
                      ADMIN
                    </span>
                  )}
                </div>
                <p className="text-xs opacity-70">{inspectedUser.fullName}</p>
              </div>

              {!isReporting && !isPollingAdmin ? (
                <div className="mt-4 space-y-2.5 text-sm">
                  <div
                    className={`p-3 rounded-xl border ${
                      darkMode ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <span className="block text-xs opacity-60">{t.blockSection}</span>
                    <span className="font-mono font-semibold">
                      {inspectedUser.blockSection || "N/A"}
                    </span>
                  </div>

                  {isViewerAdmin && (
                    <div
                      className={`p-3 rounded-xl border ${
                        darkMode ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <span className="block text-xs opacity-60">{t.studentId} (Admin View)</span>
                      <span className="font-mono font-semibold">{inspectedUser.studentId}</span>
                    </div>
                  )}

                  <div
                    className={`p-3 rounded-xl border ${
                      darkMode ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <span className="block text-xs opacity-60">{t.collegeDept}</span>
                    <span className="font-medium">{inspectedUser.college}</span>
                  </div>

                  <div
                    className={`p-3 rounded-xl border ${
                      darkMode ? "bg-slate-800/60 border-slate-700" : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <span className="block text-xs opacity-60">{t.bio}</span>
                    <p className="mt-0.5 text-sm">{inspectedUser.bio || "No bio provided."}</p>
                  </div>
                </div>
              ) : isReporting ? (
                <form
                  onSubmit={handleReportSubmit}
                  className={`mt-4 p-4 rounded-xl border space-y-3 ${
                    darkMode ? "bg-slate-800/60 border-rose-500/30" : "bg-rose-50/40 border-rose-200"
                  }`}
                >
                  <h4 className="text-xs font-bold uppercase tracking-wider text-rose-500">
                    {t.reportModalTitle}
                  </h4>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold opacity-80">{t.selectReasons}</p>
                    {REPORT_REASONS[lang].map((reason) => (
                      <label
                        key={reason}
                        className="flex items-center gap-2.5 text-xs cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={selectedReasons.includes(reason)}
                          onChange={() => toggleReasonCheckbox(reason)}
                          className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
                        />
                        <span>{reason}</span>
                      </label>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold opacity-80 mb-1">
                      {t.otherReasonLabel}
                    </label>
                    <input
                      type="text"
                      value={otherReason}
                      onChange={(e) => setOtherReason(e.target.value)}
                      placeholder={t.otherReasonPlaceholder}
                      className={`w-full px-3 py-2 rounded-lg border text-xs outline-none focus:ring-2 focus:ring-rose-500 ${
                        darkMode
                          ? "bg-slate-900 border-slate-700 text-white"
                          : "bg-white border-slate-300 text-slate-900"
                      }`}
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsReporting(false)}
                      className="flex-1 py-2 rounded-lg border border-slate-500/30 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {t.submitReport}
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={handlePollSubmit}
                  className={`mt-4 p-4 rounded-xl border space-y-3 ${
                    darkMode ? "bg-slate-800/60 border-amber-500/30" : "bg-amber-50/40 border-amber-200"
                  }`}
                >
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-500">
                    {t.pollModalTitle}
                  </h4>
                  <p className="text-[11px] opacity-80">{t.pollModalDesc}</p>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold opacity-80">{t.selectReasons}</p>
                    {ADMIN_POLL_REASONS[lang].map((reason) => (
                      <label
                        key={reason}
                        className="flex items-center gap-2.5 text-xs cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={pollReasons.includes(reason)}
                          onChange={() => togglePollReasonCheckbox(reason)}
                          className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500"
                        />
                        <span>{reason}</span>
                      </label>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold opacity-80 mb-1">
                      {t.otherReasonLabel}
                    </label>
                    <input
                      type="text"
                      value={pollOtherReason}
                      onChange={(e) => setPollOtherReason(e.target.value)}
                      placeholder={t.otherReasonPlaceholder}
                      className={`w-full px-3 py-2 rounded-lg border text-xs outline-none focus:ring-2 focus:ring-amber-500 ${
                        darkMode
                          ? "bg-slate-900 border-slate-700 text-white"
                          : "bg-white border-slate-300 text-slate-900"
                      }`}
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsPollingAdmin(false)}
                      className="flex-1 py-2 rounded-lg border border-slate-500/30 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      {t.submitPoll}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
