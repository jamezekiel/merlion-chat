import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Users,
  User,
  ShieldAlert,
  Megaphone,
  X,
  Menu,
  CheckCircle2
} from 'lucide-react';
import { TRANSLATIONS } from './data/constants';
import { supabase } from './lib/supabase';
import TopBar from './components/TopBar';
import LoginScreen from './components/LoginScreen';
import GlobalChat from './components/GlobalChat';
import StudentDashboard from './components/StudentDashboard';
import ProfileScreen from './components/ProfileScreen';
import AdminScreen from './components/AdminScreen';

const STORAGE_KEYS = {
  DARK_MODE: "udm_chat_dark_mode",
  LANG: "udm_chat_lang",
  CURRENT_USER_ID: "udm_chat_current_user_id",
  LOCKED_IDENTITY: "udm_chat_locked_identity"
};

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function mapUserRow(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    displayName: row.display_name,
    studentId: row.student_id,
    college: row.college,
    role: row.role,
    avatarColor: row.avatar_color,
    bannerTheme: row.banner_theme,
    bio: row.bio || "",
    online: row.online,
    banUntil: row.ban_until,
    banReason: row.ban_reason || ""
  };
}

function mapMessageRow(row) {
  return {
    id: row.id,
    senderId: row.sender_id,
    senderName: row.sender_name,
    senderFullName: row.sender_full_name,
    senderCollege: row.sender_college,
    senderRole: row.sender_role,
    avatarColor: row.avatar_color,
    text: row.text,
    timestamp: row.timestamp,
    unsent: Boolean(row.unsent),
    reactions: row.reactions || {},
    replyTo: row.reply_to || null
  };
}

function mapReportRow(row) {
  return {
    id: row.id,
    targetId: row.target_id,
    targetName: row.target_name,
    targetStudentId: row.target_student_id,
    reporterName: row.reporter_name,
    reasons: row.reasons || [],
    otherReason: row.other_reason || "",
    timestamp: row.timestamp
  };
}

export default function App() {
  const [darkMode, setDarkMode] = useState(() =>
    loadFromStorage(STORAGE_KEYS.DARK_MODE, false)
  );
  const [lang, setLang] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LANG, "EN")
  );
  const t = TRANSLATIONS[lang];

  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [reports, setReports] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);

  const [currentUserId, setCurrentUserId] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CURRENT_USER_ID, null)
  );
  const [lockedIdentity, setLockedIdentity] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LOCKED_IDENTITY, null)
  );

  const [activeTab, setActiveTab] = useState("chat");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeAnnouncement, setActiveAnnouncement] = useState(null);
  const [adminSentToast, setAdminSentToast] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LANG, JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, JSON.stringify(currentUserId));
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOCKED_IDENTITY, JSON.stringify(lockedIdentity));
  }, [lockedIdentity]);

  // Auto-clean user on tab/browser close
  useEffect(() => {
    if (!currentUserId) return;

    const handleTabClose = () => {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/users?id=eq.${currentUserId}`;
      const apiKey =
        import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        import.meta.env.VITE_SUPABASE_ANON_KEY;

      fetch(url, {
        method: "DELETE",
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`
        },
        keepalive: true
      });
    };

    window.addEventListener("beforeunload", handleTabClose);
    return () => window.removeEventListener("beforeunload", handleTabClose);
  }, [currentUserId]);

  useEffect(() => {
    async function fetchInitialData() {
      const [usersRes, msgsRes, reportsRes, fbRes] = await Promise.all([
        supabase.from("users").select("*").order("created_at", { ascending: true }),
        supabase.from("messages").select("*").order("created_at", { ascending: true }),
        supabase.from("reports").select("*").order("created_at", { ascending: false }),
        supabase.from("feedback").select("*").order("created_at", { ascending: false })
      ]);

      if (usersRes.data) {
        const mappedUsers = usersRes.data.map(mapUserRow);
        setUsers(mappedUsers);
        if (currentUserId && !mappedUsers.some((u) => u.id === currentUserId)) {
          setCurrentUserId(null);
        }
      }
      if (msgsRes.data) setMessages(msgsRes.data.map(mapMessageRow));
      if (reportsRes.data) setReports(reportsRes.data.map(mapReportRow));
      if (fbRes.data) setFeedbackList(fbRes.data);
    }

    fetchInitialData();

    const channel = supabase
      .channel("udm-global-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setUsers((prev) =>
              prev.some((u) => u.id === payload.new.id)
                ? prev
                : [...prev, mapUserRow(payload.new)]
            );
          } else if (payload.eventType === "UPDATE") {
            setUsers((prev) =>
              prev.map((u) => (u.id === payload.new.id ? mapUserRow(payload.new) : u))
            );
          } else if (payload.eventType === "DELETE") {
            setUsers((prev) => prev.filter((u) => u.id !== payload.old.id));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "messages" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setMessages((prev) =>
              prev.some((m) => m.id === payload.new.id)
                ? prev
                : [...prev, mapMessageRow(payload.new)]
            );
          } else if (payload.eventType === "UPDATE") {
            setMessages((prev) =>
              prev.map((m) => (m.id === payload.new.id ? mapMessageRow(payload.new) : m))
            );
          } else if (payload.eventType === "DELETE") {
            if (payload.old?.id) {
              setMessages((prev) => prev.filter((m) => m.id !== payload.old.id));
            }
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "reports" },
        (payload) => {
          setReports((prev) =>
            prev.some((r) => r.id === payload.new.id)
              ? prev
              : [mapReportRow(payload.new), ...prev]
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "feedback" },
        (payload) => {
          setFeedbackList((prev) =>
            prev.some((f) => f.id === payload.new.id) ? prev : [payload.new, ...prev]
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "announcements" },
        (payload) => {
          setActiveAnnouncement({
            text: payload.new.text,
            author: payload.new.author,
            time: payload.new.time
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const currentUser = users.find((u) => u.id === currentUserId) || null;
  const onlineCount = users.filter((u) => u.online).length;
  const isCurrentlyBanned =
    currentUser?.banUntil && new Date(currentUser.banUntil).getTime() > Date.now();

  const handleLoginSuccess = async ({ fullName, studentId, college, role }) => {
    const { data: existingUser } = await supabase
      .from("users")
      .select("id")
      .eq("student_id", studentId)
      .maybeSingle();

    if (existingUser) {
      return lang === "EN"
        ? "This Student ID is already active on another tab or device. Please log out there first."
        : "Aktibo na ang Student ID na ito sa ibang tab o device. Mag-log out muna roon.";
    }

    const newId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newUserRow = {
      id: newId,
      full_name: fullName,
      display_name: fullName,
      student_id: studentId,
      college,
      role,
      avatar_color: role === "Admin" ? "bg-amber-500" : "bg-emerald-600",
      banner_theme:
        role === "Admin"
          ? "from-amber-500 to-orange-700"
          : "from-emerald-600 to-teal-800",
      bio: `Proud Merlion from ${college}.`,
      online: true,
      ban_until: null,
      ban_reason: ""
    };

    const { error } = await supabase.from("users").insert(newUserRow);
    if (error) {
      return error.code === "23505"
        ? "This Student ID is already logged in."
        : error.message;
    }

    setLockedIdentity({ studentId, college });
    setUsers((prev) =>
      prev.some((u) => u.id === newId) ? prev : [...prev, mapUserRow(newUserRow)]
    );
    setCurrentUserId(newId);
    setActiveTab("chat");
    setMobileMenuOpen(false);
    return null;
  };

  const handleSendMessage = async (text, replyTo = null) => {
    if (!currentUser) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const msgRow = {
      id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender_id: currentUser.id,
      sender_name: currentUser.displayName,
      sender_full_name: currentUser.fullName,
      sender_college: currentUser.college,
      sender_role: currentUser.role,
      avatar_color: currentUser.avatarColor,
      text,
      timestamp: timeStr,
      unsent: false,
      reactions: {},
      reply_to: replyTo
    };

    await supabase.from("messages").insert(msgRow);
  };

  const handleUnsendMessage = async (messageId) => {
    await supabase
      .from("messages")
      .update({ unsent: true, text: "", reactions: {}, reply_to: null })
      .eq("id", messageId);

    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId
          ? { ...m, unsent: true, text: "", reactions: {}, replyTo: null }
          : m
      )
    );
  };

  const handleDeleteMessage = async (messageId) => {
    await supabase.from("messages").delete().eq("id", messageId);
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
  };

  const handleClearAllChat = async () => {
    await supabase.from("messages").delete().neq("id", "");
    setMessages([]);
  };

  const handleToggleReaction = async (messageId, emoji) => {
    if (!currentUser) return;
    const targetMsg = messages.find((m) => m.id === messageId);
    if (!targetMsg || targetMsg.unsent) return;

    const currentReactions = { ...(targetMsg.reactions || {}) };
    const existingUsers = Array.isArray(currentReactions[emoji])
      ? currentReactions[emoji]
      : [];

    const hasReacted = existingUsers.includes(currentUser.id);
    const updatedUsers = hasReacted
      ? existingUsers.filter((id) => id !== currentUser.id)
      : [...existingUsers, currentUser.id];

    if (updatedUsers.length > 0) {
      currentReactions[emoji] = updatedUsers;
    } else {
      delete currentReactions[emoji];
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, reactions: currentReactions } : m))
    );

    await supabase
      .from("messages")
      .update({ reactions: currentReactions })
      .eq("id", messageId);
  };

  const handleUpdateProfile = async ({ displayName, bio, avatarColor, bannerTheme }) => {
    if (!currentUser) return;
    await supabase
      .from("users")
      .update({
        display_name: displayName,
        bio,
        avatar_color: avatarColor,
        banner_theme: bannerTheme
      })
      .eq("id", currentUser.id);

    await supabase
      .from("messages")
      .update({
        sender_name: displayName,
        avatar_color: avatarColor
      })
      .eq("sender_id", currentUser.id);
  };

  const handleBroadcast = async (text) => {
    if (!currentUser) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    await supabase.from("announcements").insert({
      id: `ann-${Date.now()}`,
      text,
      author: currentUser.displayName,
      time: timeStr
    });

    setAdminSentToast(true);
    setTimeout(() => setAdminSentToast(false), 3500);
  };

  const handleReportUser = async ({ targetUser, reasons, otherReason }) => {
    if (!currentUser) return;
    await supabase.from("reports").insert({
      id: `rep-${Date.now()}`,
      target_id: targetUser.id,
      target_name: targetUser.displayName,
      target_student_id: targetUser.studentId,
      reporter_name: currentUser.displayName,
      reasons,
      other_reason: otherReason,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
  };

  const handleSubmitFeedback = async (text) => {
    if (!currentUser) return;
    await supabase.from("feedback").insert({
      id: `fb-${Date.now()}`,
      author: `${currentUser.displayName} (${currentUser.college})`,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
  };

  const handleBanUser = async (targetUserId, duration, unit, reason) => {
    let multiplierMs = 60 * 1000;
    if (unit === "hours") multiplierMs = 60 * 60 * 1000;
    if (unit === "days") multiplierMs = 24 * 60 * 60 * 1000;

    const banUntilIso = new Date(Date.now() + duration * multiplierMs).toISOString();
    await supabase
      .from("users")
      .update({
        ban_until: banUntilIso,
        ban_reason: reason || "Community Guidelines Violation"
      })
      .eq("id", targetUserId);
  };

  const handleUnbanUser = async (targetId) => {
    await supabase
      .from("users")
      .update({ ban_until: null, ban_reason: "" })
      .eq("id", targetId);
  };

  const handleUpdateStudentId = async (targetId, newStudentId) => {
    await supabase
      .from("users")
      .update({ student_id: newStudentId })
      .eq("id", targetId);

    if (currentUser && targetId === currentUser.id) {
      setLockedIdentity((prev) => (prev ? { ...prev, studentId: newStudentId } : prev));
    }
  };

  const handleLogout = async () => {
    if (currentUser) {
      const leavingId = currentUser.id;
      await supabase.from("messages").delete().eq("sender_id", leavingId);
      await supabase.from("users").delete().eq("id", leavingId);
      setUsers((prev) => prev.filter((u) => u.id !== leavingId));
      setMessages((prev) => prev.filter((m) => m.senderId !== leavingId));
    }
    setCurrentUserId(null);
    setMobileMenuOpen(false);
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div
      className={`h-screen flex flex-col overflow-hidden transition-colors ${
        darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
      }`}
    >
      <TopBar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        lang={lang}
        setLang={setLang}
        t={t}
        currentUser={currentUser}
        onlineCount={onlineCount}
      />

      {!currentUser ? (
        <div className="flex-1 overflow-y-auto flex flex-col">
          <LoginScreen
            darkMode={darkMode}
            lang={lang}
            t={t}
            lockedIdentity={lockedIdentity}
            onLoginSuccess={handleLoginSuccess}
          />
        </div>
      ) : (
        <>
          {activeAnnouncement && currentUser.role === "Member" && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
              <div
                className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
                  darkMode
                    ? "bg-slate-900 border-amber-500/50 text-white"
                    : "bg-white border-amber-300 text-slate-900"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-amber-500 font-bold">
                    <Megaphone className="w-5 h-5" />
                    <span>{t.announcementTitle}</span>
                  </div>
                  <button
                    onClick={() => setActiveAnnouncement(null)}
                    className="p-1 rounded-lg hover:bg-slate-500/10 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm leading-relaxed mb-4">{activeAnnouncement.text}</p>
                <div className="flex items-center justify-between text-xs opacity-70 border-t pt-3 border-slate-500/20">
                  <span>By: {activeAnnouncement.author}</span>
                  <span>{activeAnnouncement.time}</span>
                </div>
              </div>
            </div>
          )}

          {adminSentToast && currentUser.role === "Admin" && (
            <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.announcementSentToast}</span>
            </div>
          )}

          <nav
            className={`border-b px-4 sm:px-6 py-2 shrink-0 relative ${
              darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div className="w-full flex items-center justify-between">
              <button
                onClick={() => switchTab("chat")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                  activeTab === "chat"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "hover:bg-slate-500/10 opacity-80"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>{t.globalChat}</span>
              </button>

              <div className="hidden md:flex items-center gap-1.5">
                <button
                  onClick={() => switchTab("dashboard")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    activeTab === "dashboard"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "hover:bg-slate-500/10 opacity-80"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>{t.studentDashboard}</span>
                </button>

                <button
                  onClick={() => switchTab("profile")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    activeTab === "profile"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "hover:bg-slate-500/10 opacity-80"
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>{t.myProfile}</span>
                </button>

                {currentUser.role === "Admin" && (
                  <button
                    onClick={() => switchTab("admin")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
                      activeTab === "admin"
                        ? "bg-amber-500 text-slate-950 shadow-xs"
                        : "text-amber-500 hover:bg-amber-500/10"
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>{t.adminPanel}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className={`md:hidden p-2 rounded-xl border transition cursor-pointer ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-slate-100 border-slate-200 text-slate-800"
                }`}
                aria-label="Open Navigation Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {mobileMenuOpen && (
              <div
                className={`md:hidden mt-2 pt-2 border-t flex flex-col gap-1.5 ${
                  darkMode ? "border-slate-800" : "border-slate-200"
                }`}
              >
                <button
                  onClick={() => switchTab("dashboard")}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-left transition ${
                    activeTab === "dashboard"
                      ? "bg-emerald-600 text-white"
                      : "hover:bg-slate-500/10"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>{t.studentDashboard}</span>
                </button>

                <button
                  onClick={() => switchTab("profile")}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-left transition ${
                    activeTab === "profile"
                      ? "bg-emerald-600 text-white"
                      : "hover:bg-slate-500/10"
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>{t.myProfile}</span>
                </button>

                {currentUser.role === "Admin" && (
                  <button
                    onClick={() => switchTab("admin")}
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-left transition ${
                      activeTab === "admin"
                        ? "bg-amber-500 text-slate-950"
                        : "text-amber-500 hover:bg-amber-500/10"
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>{t.adminPanel}</span>
                  </button>
                )}
              </div>
            )}
          </nav>

          {activeTab === "chat" ? (
            <main className="flex-1 flex flex-col w-full overflow-hidden">
              <GlobalChat
                darkMode={darkMode}
                t={t}
                currentUser={currentUser}
                messages={messages}
                onSendMessage={handleSendMessage}
                onUnsendMessage={handleUnsendMessage}
                onDeleteMessage={handleDeleteMessage}
                onToggleReaction={handleToggleReaction}
                onSubmitFeedback={handleSubmitFeedback}
                isBanned={isCurrentlyBanned}
              />
            </main>
          ) : (
            <main className="flex-1 overflow-y-auto">
              <div className="max-w-5xl w-full mx-auto p-4 sm:p-6">
                {activeTab === "dashboard" && (
                  <StudentDashboard
                    darkMode={darkMode}
                    lang={lang}
                    t={t}
                    currentUser={currentUser}
                    users={users}
                    onReportUser={handleReportUser}
                  />
                )}

                {activeTab === "profile" && (
                  <ProfileScreen
                    darkMode={darkMode}
                    t={t}
                    currentUser={currentUser}
                    onUpdateProfile={handleUpdateProfile}
                    onLogout={handleLogout}
                  />
                )}

                {activeTab === "admin" && currentUser.role === "Admin" && (
                  <AdminScreen
                    darkMode={darkMode}
                    t={t}
                    currentUser={currentUser}
                    users={users}
                    reports={reports}
                    feedbackList={feedbackList}
                    onBroadcast={handleBroadcast}
                    onClearAllChat={handleClearAllChat}
                    onBanUser={handleBanUser}
                    onUnbanUser={handleUnbanUser}
                    onUpdateStudentId={handleUpdateStudentId}
                  />
                )}
              </div>
            </main>
          )}
        </>
      )}
    </div>
  );
}
