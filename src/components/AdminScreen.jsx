import React, { useState } from 'react';
import {
  Megaphone,
  ShieldAlert,
  Edit3,
  Check,
  Flag,
  MessageSquarePlus,
  Trash2,
  Vote,
  X
} from 'lucide-react';

export default function AdminScreen({
  darkMode,
  t,
  currentUser,
  users,
  reports,
  adminPolls,
  feedbackList,
  onBroadcast,
  onClearAllChat,
  onDeleteReport,
  onResolveAdminPoll,
  onBanUser,
  onUnbanUser,
  onUpdateStudentId
}) {
  const [announcementDraft, setAnnouncementDraft] = useState("");
  const [selectedTargetUserId, setSelectedTargetUserId] = useState("");
  const [banDurationVal, setBanDurationVal] = useState(1);
  const [banUnit, setBanUnit] = useState("minutes");
  const [banReasonInput, setBanReasonInput] = useState("Evaded chat filter / disrespectful behavior");

  const [editingIdFor, setEditingIdFor] = useState(null);
  const [newStudentIdText, setNewStudentIdText] = useState("");
  const [confirmClearChat, setConfirmClearChat] = useState(false);

  const handleBroadcastSubmit = (e) => {
    e.preventDefault();
    if (!announcementDraft.trim()) return;
    onBroadcast(announcementDraft.trim());
    setAnnouncementDraft("");
  };

  const handleBanSubmit = (e) => {
    e.preventDefault();
    if (!selectedTargetUserId) return;
    const clampedDuration = Math.min(9999999, Math.max(1, Number(banDurationVal) || 1));
    onBanUser(selectedTargetUserId, clampedDuration, banUnit, banReasonInput.trim());
  };

  const handleSaveId = (userId) => {
    if (newStudentIdText.trim()) {
      onUpdateStudentId(userId, newStudentIdText.trim());
    }
    setEditingIdFor(null);
    setNewStudentIdText("");
  };

  const handleClearChatClick = () => {
    if (!confirmClearChat) {
      setConfirmClearChat(true);
      setTimeout(() => setConfirmClearChat(false), 4000);
      return;
    }
    onClearAllChat();
    setConfirmClearChat(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. Broadcast Announcement Pop-up & Clear All Global Chat */}
      <div
        className={`rounded-2xl border p-5 space-y-4 ${
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-amber-500 font-bold">
            <Megaphone className="w-5 h-5" />
            <h3>{t.postAnnouncement}</h3>
          </div>

          <button
            type="button"
            onClick={handleClearChatClick}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              confirmClearChat
                ? "bg-rose-600 text-white animate-pulse"
                : "bg-rose-500/15 text-rose-500 hover:bg-rose-500/25 border border-rose-500/30"
            }`}
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {confirmClearChat ? "Click Again to Confirm Clear All" : "Clear All Chat"}
            </span>
          </button>
        </div>

        <form onSubmit={handleBroadcastSubmit} className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={announcementDraft}
            onChange={(e) => setAnnouncementDraft(e.target.value)}
            placeholder={t.announcementPlaceholder}
            className={`flex-1 px-3.5 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-amber-500 ${
              darkMode
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-slate-50 border-slate-300 text-slate-900"
            }`}
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm transition cursor-pointer"
          >
            {t.broadcastBtn}
          </button>
        </form>
      </div>

      {/* 2. Co-Admin Ban Polls Decision Box */}
      <div
        className={`rounded-2xl border p-5 ${
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-amber-500 font-bold">
            <Vote className="w-5 h-5" />
            <h3>{t.adminPollsInboxTitle}</h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-500">
            {adminPolls.length}
          </span>
        </div>

        {adminPolls.length === 0 ? (
          <p className="text-xs opacity-60">{t.noPolls}</p>
        ) : (
          <div className="space-y-3">
            {adminPolls.map((poll) => {
              const yesCount = poll.votesYes?.length || 0;
              const noCount = poll.votesNo?.length || 0;
              const isSelfPolled = poll.targetAdminId === currentUser.id;

              return (
                <div
                  key={poll.id}
                  className={`p-4 rounded-xl border text-xs space-y-2 ${
                    darkMode
                      ? "bg-slate-800/50 border-amber-500/30"
                      : "bg-amber-50/40 border-amber-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-amber-500">
                      Target Admin: {poll.targetAdminName}
                    </span>
                    <span className="opacity-65">
                      Started by {poll.createdByName} • {poll.timestamp}
                    </span>
                  </div>

                  {poll.reasons?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {poll.reasons.map((r) => (
                        <span
                          key={r}
                          className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-500 font-medium"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  )}

                  {poll.otherReason && (
                    <p className="opacity-90 italic">"{poll.otherReason}"</p>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-500/20">
                    <div className="flex items-center gap-3 font-semibold">
                      <span className="text-rose-500">Yes (Ban): {yesCount}</span>
                      <span className="text-emerald-500">No (Keep): {noCount}</span>
                    </div>

                    {isSelfPolled ? (
                      <span className="text-[11px] opacity-60 italic">
                        Awaiting Co-Admin decision
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onResolveAdminPoll(poll, false)}
                          className="px-3 py-1.5 rounded-lg border border-slate-500/30 hover:bg-slate-500/10 font-semibold cursor-pointer"
                        >
                          {t.dismissPoll}
                        </button>
                        <button
                          type="button"
                          onClick={() => onResolveAdminPoll(poll, true)}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                        >
                          {t.confirmBanAdmin}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Admin-Only Student Reports Inbox (With Individual Remove Button) */}
      <div
        className={`rounded-2xl border p-5 ${
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-rose-500 font-bold">
            <Flag className="w-5 h-5" />
            <h3>{t.reportsInboxTitle}</h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/15 text-rose-500">
            {reports.length}
          </span>
        </div>

        {reports.length === 0 ? (
          <p className="text-xs opacity-60">{t.noReports}</p>
        ) : (
          <div className="space-y-3">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                  darkMode ? "bg-slate-800/50 border-slate-700" : "bg-rose-50/40 border-rose-200"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-rose-500">
                    Reported: {rep.targetName} ({rep.targetStudentId})
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="opacity-60">
                      By {rep.reporterName} • {rep.timestamp}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteReport(rep.id)}
                      className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/15 transition cursor-pointer"
                      title={t.removeReport}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {rep.reasons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {rep.reasons.map((r) => (
                      <span
                        key={r}
                        className="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-500 font-medium"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                )}
                {rep.otherReason && (
                  <p className="opacity-85 italic pt-1">"{rep.otherReason}"</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Moderation, Custom Duration Bans (Default 1 - 9,999,999), and Student ID Overrides */}
      <div
        className={`rounded-2xl border p-5 ${
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center gap-2 text-rose-500 font-bold mb-4">
          <ShieldAlert className="w-5 h-5" />
          <h3>{t.moderationTitle}</h3>
        </div>

        <form
          onSubmit={handleBanSubmit}
          className={`p-4 rounded-xl border mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 ${
            darkMode ? "bg-slate-800/50 border-slate-700" : "bg-slate-50 border-slate-200"
          }`}
        >
          <div>
            <label className="block text-xs font-semibold opacity-75 mb-1">
              Target Merlion
            </label>
            <select
              value={selectedTargetUserId}
              onChange={(e) => setSelectedTargetUserId(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border text-xs outline-none ${
                darkMode
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-300 text-slate-900"
              }`}
            >
              <option value="">Choose user...</option>
              {users
                .filter((u) => u.id !== currentUser.id)
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName} ({u.studentId})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold opacity-75 mb-1">
              {t.banDuration}
            </label>
            <input
              type="number"
              min={1}
              max={9999999}
              value={banDurationVal}
              onChange={(e) => setBanDurationVal(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border text-xs outline-none ${
                darkMode
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-300 text-slate-900"
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold opacity-75 mb-1">
              {t.banUnit}
            </label>
            <select
              value={banUnit}
              onChange={(e) => setBanUnit(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border text-xs outline-none ${
                darkMode
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-300 text-slate-900"
              }`}
            >
              <option value="minutes">{t.minutes}</option>
              <option value="hours">{t.hours}</option>
              <option value="days">{t.days}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold opacity-75 mb-1">
              {t.banReason}
            </label>
            <input
              type="text"
              value={banReasonInput}
              onChange={(e) => setBanReasonInput(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border text-xs outline-none ${
                darkMode
                  ? "bg-slate-900 border-slate-700 text-white"
                  : "bg-white border-slate-300 text-slate-900"
              }`}
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full py-2 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition cursor-pointer"
            >
              {t.issueBan}
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {users.map((u) => {
            const banned = u.banUntil && new Date(u.banUntil).getTime() > Date.now();
            return (
              <div
                key={u.id}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  darkMode ? "border-slate-800 bg-slate-800/30" : "border-slate-200 bg-slate-50/50"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">{u.displayName}</span>
                    <span className="text-xs opacity-60">
                      ({u.fullName} • {u.blockSection})
                    </span>
                    {banned && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-500/20 text-rose-500">
                        BANNED
                      </span>
                    )}
                  </div>
                  <p className="text-xs opacity-70">{u.college}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {editingIdFor === u.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        value={newStudentIdText}
                        onChange={(e) => setNewStudentIdText(e.target.value)}
                        className={`px-2 py-1 text-xs font-mono rounded border w-28 ${
                          darkMode
                            ? "bg-slate-900 border-slate-700 text-white"
                            : "bg-white border-slate-300"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveId(u.id)}
                        className="p-1.5 rounded bg-emerald-600 text-white cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingIdFor(u.id);
                        setNewStudentIdText(u.studentId);
                      }}
                      className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition cursor-pointer ${
                        darkMode
                          ? "border-slate-700 hover:bg-slate-800"
                          : "border-slate-300 hover:bg-slate-100"
                      }`}
                      title={t.editStudentId}
                    >
                      <span>{u.studentId}</span>
                      <Edit3 className="w-3 h-3 opacity-70" />
                    </button>
                  )}

                  {banned && (
                    <button
                      type="button"
                      onClick={() => onUnbanUser(u.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      {t.unbanUser}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Student Improvement Feedback Inbox */}
      <div
        className={`rounded-2xl border p-5 ${
          darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center gap-2 text-emerald-500 font-bold mb-3">
          <MessageSquarePlus className="w-5 h-5" />
          <h3>{t.feedbackInboxTitle}</h3>
        </div>
        {feedbackList.length === 0 ? (
          <p className="text-xs opacity-60">{t.noFeedback}</p>
        ) : (
          <div className="space-y-2">
            {feedbackList.map((fb) => (
              <div
                key={fb.id}
                className={`p-3 rounded-xl border text-xs ${
                  darkMode ? "bg-slate-800/40 border-slate-700" : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex justify-between opacity-65 mb-1">
                  <span className="font-semibold">{fb.author}</span>
                  <span>{fb.timestamp}</span>
                </div>
                <p>{fb.text}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
