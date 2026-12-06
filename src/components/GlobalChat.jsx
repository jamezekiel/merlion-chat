import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  CheckCircle2,
  AlertTriangle,
  Ban,
  MessageSquarePlus,
  X,
  Trash2,
  Reply,
  SmilePlus,
  Undo2,
  ShieldCheck,
  Vote,
  ThumbsUp,
  Heart,
  Laugh,
  Flame,
  Award,
  Clock
} from "lucide-react";
import { CHAT_RULES_LIST } from "../data/constants";
import { getTwoInitials, checkMessageViolation } from "../utils/helpers";

const SVG_REACTIONS = [
  { key: "like", label: "Like", Icon: ThumbsUp, activeColor: "text-blue-500" },
  { key: "love", label: "Love", Icon: Heart, activeColor: "text-rose-500" },
  { key: "haha", label: "Haha", Icon: Laugh, activeColor: "text-amber-500" },
  { key: "fire", label: "Fire", Icon: Flame, activeColor: "text-orange-500" },
  { key: "clap", label: "Props", Icon: Award, activeColor: "text-emerald-500" }
];

const REACTION_MAP = Object.fromEntries(SVG_REACTIONS.map((r) => [r.key, r]));

export default function GlobalChat({
  darkMode,
  lang,
  t,
  currentUser,
  users,
  messages,
  adminPolls,
  onSendMessage,
  onUnsendMessage,
  onDeleteMessage,
  onToggleReaction,
  onVoteAdminPoll,
  onExpireAdminPoll,
  onSubmitFeedback,
  isBanned,
}) {
  const [chatInput, setChatInput] = useState("");
  const [filterAlert, setFilterAlert] = useState(false);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);

  const [replyingTo, setReplyingTo] = useState(null);
  const [openReactionPickerId, setOpenReactionPickerId] = useState(null);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackToast, setFeedbackToast] = useState(false);

  // Live 1-second tick for 10-second Admin Ban Poll countdown
  const [nowMs, setNowMs] = useState(() => Date.now());
  const expiredHandledRef = useRef(new Set());

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // Tick every 250ms while any Admin Poll is open
  useEffect(() => {
    if (!adminPolls || adminPolls.length === 0) return;
    const interval = setInterval(() => {
      const current = Date.now();
      setNowMs(current);

      adminPolls.forEach((poll) => {
        if (!poll.expiresAt) return;
        const endMs = new Date(poll.expiresAt).getTime();
        if (current >= endMs && !expiredHandledRef.current.has(poll.id)) {
          expiredHandledRef.current.add(poll.id);
          onExpireAdminPoll(poll);
        }
      });
    }, 250);

    return () => clearInterval(interval);
  }, [adminPolls, onExpireAdminPoll]);

  // Helper to resolve reactor user IDs into display names
  const getReactorNames = (userIds) => {
    return userIds.map((uid) => {
      if (uid === currentUser.id) return currentUser.displayName;
      const found = users?.find((u) => u.id === uid);
      return found ? found.displayName : "Merlion";
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !currentUser || isBanned) return;

    if (checkMessageViolation(chatInput)) {
      setFilterAlert(true);
      setTimeout(() => setFilterAlert(false), 5000);
      return;
    }

    onSendMessage(chatInput.trim(), replyingTo);
    setChatInput("");
    setReplyingTo(null);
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
      {/* Top Safety Strip with Rules Hyperlink Pop-up */}
      <div
        className={`px-4 sm:px-6 py-2 text-xs flex items-center justify-between border-b shrink-0 ${
          darkMode
            ? "bg-slate-900/70 border-slate-800/80 text-emerald-400"
            : "bg-emerald-50/80 border-emerald-100 text-emerald-800"
        }`}
      >
        <span className="flex items-center gap-1.5 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t.chatFriendlyBadge}</span>
        </span>

        <button
          type="button"
          onClick={() => setRulesModalOpen(true)}
          className="underline font-semibold hover:opacity-80 cursor-pointer"
        >
          {t.viewRulesBtn}
        </button>
      </div>

      {/* Live 10-Second Admin Ban Poll Banner (No Cancel Button for Members) */}
      {adminPolls && adminPolls.length > 0 && (
        <div
          className={`px-4 sm:px-8 py-3 border-b space-y-2.5 shrink-0 ${
            darkMode
              ? "bg-amber-950/35 border-amber-500/30 text-amber-100"
              : "bg-amber-50 border-amber-200 text-amber-950"
          }`}
        >
          {adminPolls.map((poll) => {
            const votedYes = poll.votesYes?.includes(currentUser.id);
            const votedNo = poll.votesNo?.includes(currentUser.id);
            const combinedReasons = [
              ...(poll.reasons || []),
              ...(poll.otherReason ? [`Other: ${poll.otherReason}`] : [])
            ].join(" • ");

            const remainingSec = poll.expiresAt
              ? Math.max(0, Math.ceil((new Date(poll.expiresAt).getTime() - nowMs) / 1000))
              : 10;

            return (
              <div
                key={poll.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-start gap-2 min-w-0">
                  <Vote className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-amber-500">
                        Ban Admin {poll.targetAdminName}?
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-500 font-mono font-bold text-[11px]">
                        <Clock className="w-3 h-3" />
                        {remainingSec}s
                      </span>
                    </div>
                    {combinedReasons && (
                      <p className="opacity-85 text-[11px] truncate mt-0.5">
                        Reason: {combinedReasons}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={remainingSec === 0}
                    onClick={() => onVoteAdminPoll(poll.id, "yes")}
                    className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer disabled:opacity-50 ${
                      votedYes
                        ? "bg-rose-600 text-white shadow-xs"
                        : "bg-rose-500/15 text-rose-500 hover:bg-rose-500/25"
                    }`}
                  >
                    Yes ({poll.votesYes?.length || 0})
                  </button>
                  <button
                    type="button"
                    disabled={remainingSec === 0}
                    onClick={() => onVoteAdminPoll(poll.id, "no")}
                    className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer disabled:opacity-50 ${
                      votedNo
                        ? "bg-emerald-600 text-white shadow-xs"
                        : "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25"
                    }`}
                  >
                    No ({poll.votesNo?.length || 0})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Maximized Borderless Messages Feed */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-5 space-y-4">
        {messages.map((msg) => {
          const isOwn = msg.senderId === currentUser.id;
          const isUnsent = Boolean(msg.unsent);
          const isSenderAdmin = msg.senderRole === "Admin";
          const reactions = msg.reactions || {};
          const reactionEntries = Object.entries(reactions).filter(
            ([key, userIds]) =>
              REACTION_MAP[key] && Array.isArray(userIds) && userIds.length > 0
          );

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 group ${isOwn ? "flex-row-reverse" : ""}`}
            >
              {msg.avatarPhoto ? (
                <img
                  src={msg.avatarPhoto}
                  alt={msg.senderName}
                  className="w-9 h-9 rounded-xl object-cover shrink-0 shadow-xs"
                />
              ) : (
                <div
                  className={`w-9 h-9 rounded-xl ${msg.avatarColor} text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-xs`}
                >
                  {getTwoInitials(msg.senderFullName)}
                </div>
              )}

              <div
                className={`max-w-[82%] sm:max-w-[65%] ${
                  isOwn ? "items-end" : "items-start"
                } flex flex-col`}
              >
                <div className="flex items-center gap-2 mb-1 px-1">
                  <span className="text-xs font-bold">{msg.senderName}</span>
                  {isSenderAdmin && (
                    <span className="px-1.5 py-0.2 text-[10px] font-bold rounded bg-amber-500/20 text-amber-500">
                      ADMIN
                    </span>
                  )}
                  <span className="text-[10px] opacity-60">
                    {msg.timestamp}
                  </span>
                </div>

                {!isUnsent && msg.replyTo && (
                  <div
                    className={`mb-1 px-3 py-1.5 rounded-xl text-xs border-l-2 max-w-full ${
                      darkMode
                        ? "bg-slate-900/90 border-emerald-500 text-slate-300"
                        : "bg-slate-200/70 border-emerald-600 text-slate-600"
                    }`}
                  >
                    <span className="block font-semibold text-[10px] text-emerald-500">
                      Replying to {msg.replyTo.senderName}
                    </span>
                    <p className="truncate opacity-80">{msg.replyTo.text}</p>
                  </div>
                )}

                <div
                  className={`relative flex items-center gap-1.5 ${
                    isOwn ? "flex-row-reverse" : ""
                  }`}
                >
                  {isUnsent ? (
                    <div
                      className={`px-4 py-2 rounded-2xl text-xs italic border ${
                        darkMode
                          ? "border-slate-800 text-slate-500 bg-slate-900/40"
                          : "border-slate-200 text-slate-400 bg-slate-100/70"
                      }`}
                    >
                      {msg.senderName} unsent a message
                    </div>
                  ) : (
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
                  )}

                  {!isUnsent && (
                    <div className="flex items-center gap-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenReactionPickerId((prev) =>
                            prev === msg.id ? null : msg.id
                          )
                        }
                        className="p-1.5 rounded-lg hover:bg-slate-500/15 opacity-75 hover:opacity-100 cursor-pointer"
                        title="React (1 per user)"
                      >
                        <SmilePlus className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setReplyingTo((prev) =>
                            prev?.id === msg.id
                              ? null
                              : {
                                  id: msg.id,
                                  senderName: msg.senderName,
                                  text: msg.text
                                }
                          )
                        }
                        className={`p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer ${
                          replyingTo?.id === msg.id
                            ? "text-emerald-500 opacity-100"
                            : "opacity-75 hover:opacity-100"
                        }`}
                        title="Reply"
                      >
                        <Reply className="w-3.5 h-3.5" />
                      </button>

                      {isOwn && (
                        <button
                          type="button"
                          onClick={() => onUnsendMessage(msg.id)}
                          className="p-1.5 rounded-lg text-amber-500 hover:bg-amber-500/15 cursor-pointer"
                          title="Unsend message"
                        >
                          <Undo2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {currentUser.role === "Admin" && (
                        <button
                          type="button"
                          onClick={() => onDeleteMessage(msg.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                          title="Delete message permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* SVG Icon Reaction Picker Popover (1 Reaction Per User) */}
                  {openReactionPickerId === msg.id && !isUnsent && (
                    <div
                      className={`absolute -top-11 ${
                        isOwn ? "right-0" : "left-0"
                      } z-20 flex items-center gap-1 px-2.5 py-1.5 rounded-full border shadow-lg ${
                        darkMode
                          ? "bg-slate-900 border-slate-700"
                          : "bg-white border-slate-200"
                      }`}
                    >
                      {SVG_REACTIONS.map(({ key, label, Icon, activeColor }) => {
                        const reacted = reactions[key]?.includes(currentUser.id);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              onToggleReaction(msg.id, key);
                              setOpenReactionPickerId(null);
                            }}
                            title={label}
                            className={`px-2 py-1 rounded-full flex items-center gap-1 text-[11px] font-semibold transition hover:scale-105 cursor-pointer ${
                              reacted
                                ? `bg-emerald-500/15 ${activeColor}`
                                : "opacity-80 hover:opacity-100"
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* SVG Icon Reaction Pills Showing Reactor Names */}
                {!isUnsent && reactionEntries.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1 mt-1.5 px-1">
                    {reactionEntries.map(([key, userIds]) => {
                      const reactionMeta = REACTION_MAP[key];
                      const IconComponent = reactionMeta.Icon;
                      const hasReacted = userIds.includes(currentUser.id);
                      const namesList = getReactorNames(userIds);
                      const namesLabel =
                        namesList.length <= 2
                          ? namesList.join(", ")
                          : `${namesList.slice(0, 2).join(", ")} +${namesList.length - 2}`;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => onToggleReaction(msg.id, key)}
                          title={`${reactionMeta.label} by: ${namesList.join(", ")}`}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                            hasReacted
                              ? `bg-emerald-500/15 border-emerald-500/40 ${reactionMeta.activeColor}`
                              : darkMode
                              ? "bg-slate-900 border-slate-800 text-slate-300"
                              : "bg-white border-slate-200 text-slate-700"
                          }`}
                        >
                          <IconComponent className="w-3 h-3 shrink-0" />
                          <span>{namesLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Hide Admin Block Section -> Show "Admin"; Show Block Section for Members */}
                <span className="text-[10px] font-mono opacity-65 mt-1 px-1">
                  {isSenderAdmin ? "Admin" : msg.senderBlockSection || "Merlion"}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* Floating Bottom-Right Feedback Widget */}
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

      {filterAlert && (
        <div className="mx-4 sm:mx-8 mb-2 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-500 text-xs font-medium flex items-center gap-2 shrink-0">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{t.blockedWarning}</span>
        </div>
      )}

      {replyingTo && !isBanned && (
        <div
          className={`px-4 sm:px-8 py-2 border-t flex items-center justify-between text-xs shrink-0 ${
            darkMode
              ? "bg-slate-900/90 border-slate-800 text-slate-300"
              : "bg-emerald-50/70 border-emerald-100 text-slate-700"
          }`}
        >
          <div className="min-w-0 pr-2">
            <span className="font-bold text-emerald-500">
              Replying to {replyingTo.senderName}:{" "}
            </span>
            <span className="truncate opacity-80">{replyingTo.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setReplyingTo(null)}
            className="p-1 rounded-lg hover:bg-slate-500/15 cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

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
              onClick={() => setRulesModalOpen(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
