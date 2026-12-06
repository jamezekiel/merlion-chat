import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  CheckCircle2,
  AlertTriangle,
  Ban,
  MessageSquarePlus,
  X,
} from "lucide-react";
import { getTwoInitials, checkMessageViolation } from "../utils/helpers";

export default function GlobalChat({
  darkMode,
  t,
  currentUser,
  messages,
  onSendMessage,
  onSubmitFeedback,
  isBanned,
}) {
  const [chatInput, setChatInput] = useState("");
  const [filterAlert, setFilterAlert] = useState(false);

  // Feedback Popover State (Bottom-Right Corner)
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackToast, setFeedbackToast] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !currentUser || isBanned) return;

    if (checkMessageViolation(chatInput)) {
      setFilterAlert(true);
      setTimeout(() => setFilterAlert(false), 5000);
      return;
    }

    onSendMessage(chatInput.trim());
    setChatInput("");
    setFilterAlert(false);
  };

  const handleFeedbackSubmit = (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    onSubmitFeedback(feedbackText.trim());
    setFeedbackText("");
    setFeedbackOpen(false);
    setFeedbackToast(true);
    setTimeout(() => setFeedbackToast(false), 3500);
  };

  return (
    <div
      className={`relative flex-1 flex flex-col w-full h-full overflow-hidden ${
        darkMode ? "bg-slate-950" : "bg-slate-50"
      }`}
    >
      {/* Subtle Top Safety Strip */}
      <div
        className={`px-4 sm:px-6 py-2 text-xs flex items-center justify-between border-b shrink-0 ${
          darkMode
            ? "bg-slate-900/70 border-slate-800/80 text-emerald-400"
            : "bg-emerald-50/80 border-emerald-100 text-emerald-800"
        }`}
      >
        <span className="flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {t.chatFriendlyBadge}
        </span>
        <span className="opacity-70 hidden sm:inline">
          UDM Merlions Safe Space
        </span>
      </div>

      {/* Maximized Borderless Messages Feed */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-5 space-y-4">
        {messages.map((msg) => {
          const isOwn = msg.senderId === currentUser.id;
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isOwn ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`w-9 h-9 rounded-xl ${msg.avatarColor} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs`}
              >
                {getTwoInitials(msg.senderFullName)}
              </div>

              <div
                className={`max-w-[82%] sm:max-w-[65%] ${
                  isOwn ? "items-end" : "items-start"
                } flex flex-col`}
              >
                <div className="flex items-center gap-2 mb-1 px-1">
                  <span className="text-xs font-bold">{msg.senderName}</span>
                  {msg.senderRole === "Admin" && (
                    <span className="px-1.5 py-0.2 text-[10px] font-bold rounded bg-amber-500/20 text-amber-500">
                      ADMIN
                    </span>
                  )}
                  <span className="text-[10px] opacity-60">
                    {msg.timestamp}
                  </span>
                </div>

                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed wrap-break-word ${
                    isOwn
                      ? "bg-emerald-600 text-white rounded-tr-xs"
                      : darkMode
                        ? "bg-slate-800 text-slate-100 rounded-tl-xs"
                        : "bg-white text-slate-800 shadow-2xs rounded-tl-xs"
                  }`}
                >
                  {msg.text}
                </div>

                <span className="text-[10px] opacity-55 mt-1 px-1">
                  {msg.senderCollege}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* Floating Bottom-Right Feedback Button & Popover (Positioned above input bar) */}
      <div className="fixed bottom-20 right-4 sm:right-6 z-30 flex flex-col items-end gap-2">
        {feedbackToast && (
          <div className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-lg flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.feedbackSentToast}</span>
          </div>
        )}

        {feedbackOpen && (
          <div
            className={`w-72 sm:w-80 rounded-2xl border p-4 shadow-2xl ${
              darkMode
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {t.feedbackTitle}
              </span>
              <button
                type="button"
                onClick={() => setFeedbackOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-500/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleFeedbackSubmit} className="space-y-2.5">
              <textarea
                rows={3}
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder={t.feedbackPlaceholder}
                className={`w-full p-2.5 rounded-xl text-xs outline-none resize-none ${
                  darkMode
                    ? "bg-slate-800 text-white"
                    : "bg-slate-100 text-slate-900"
                }`}
              />

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                {t.sendFeedback}
              </button>
            </form>
          </div>
        )}

        <button
          type="button"
          onClick={() => setFeedbackOpen((prev) => !prev)}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold shadow-lg border transition cursor-pointer ${
            darkMode
              ? "bg-slate-800 border-slate-700 text-emerald-400 hover:bg-slate-700"
              : "bg-white border-slate-200 text-emerald-700 hover:bg-emerald-50"
          }`}
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>{t.feedbackBtn}</span>
        </button>
      </div>

      {/* Chat-Friendly Filter Alert */}
      {filterAlert && (
        <div className="mx-4 sm:mx-8 mb-2 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-500 text-xs font-medium flex items-center gap-2 shrink-0">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{t.blockedWarning}</span>
        </div>
      )}

      {/* Banned Lockout OR Full-Width Message Composer */}
      {isBanned ? (
        <div className="p-4 bg-rose-500/10 border-t border-rose-500/30 text-rose-500 text-sm shrink-0">
          <div className="font-bold flex items-center gap-2">
            <Ban className="w-4 h-4" />
            <span>{t.bannedNoticeTitle}</span>
          </div>
          <p className="text-xs mt-1 opacity-90">
            {t.bannedNoticeDesc} ({currentUser.banReason})
          </p>
          <p className="text-xs font-mono mt-1">
            Until: {new Date(currentUser.banUntil).toLocaleString()}
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className={`px-4 sm:px-8 py-3 border-t flex items-center gap-2 shrink-0 ${
            darkMode
              ? "border-slate-800 bg-slate-900"
              : "border-slate-200 bg-white"
          }`}
        >
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder={t.typeMessage}
            className={`flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none focus:ring-2 focus:ring-emerald-500 ${
              darkMode
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-slate-50 border-slate-300 text-slate-900"
            }`}
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center gap-1.5 transition shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t.send}</span>
          </button>
        </form>
      )}
    </div>
  );
}
