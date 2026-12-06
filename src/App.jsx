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
import { TRANSLATIONS, INITIAL_USERS, INITIAL_MESSAGES } from './data/constants';
import TopBar from './components/TopBar';
import LoginScreen from './components/LoginScreen';
import GlobalChat from './components/GlobalChat';
import StudentDashboard from './components/StudentDashboard';
import ProfileScreen from './components/ProfileScreen';
import AdminScreen from './components/AdminScreen';

const STORAGE_KEYS = {
  DARK_MODE: "udm_chat_dark_mode",
  LANG: "udm_chat_lang",
  USERS: "udm_chat_users",
  CURRENT_USER_ID: "udm_chat_current_user_id",
  LOCKED_IDENTITY: "udm_chat_locked_identity",
  MESSAGES: "udm_chat_messages"
};

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Persisted across page refreshes
  const [darkMode, setDarkMode] = useState(() =>
    loadFromStorage(STORAGE_KEYS.DARK_MODE, false)
  );
  const [lang, setLang] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LANG, "EN")
  );
  const t = TRANSLATIONS[lang];

  const [users, setUsers] = useState(() =>
    loadFromStorage(STORAGE_KEYS.USERS, INITIAL_USERS)
  );
  const [currentUserId, setCurrentUserId] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CURRENT_USER_ID, null)
  );
  const [lockedIdentity, setLockedIdentity] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LOCKED_IDENTITY, null)
  );
  const [messages, setMessages] = useState(() =>
    loadFromStorage(STORAGE_KEYS.MESSAGES, INITIAL_MESSAGES)
  );

  const [activeTab, setActiveTab] = useState("chat");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeAnnouncement, setActiveAnnouncement] = useState(null);
  const [adminSentToast, setAdminSentToast] = useState(false);

  const [reports, setReports] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);

  // Sync persisted state to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LANG, JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, JSON.stringify(currentUserId));
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOCKED_IDENTITY, JSON.stringify(lockedIdentity));
  }, [lockedIdentity]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  }, [messages]);

  const currentUser = users.find((u) => u.id === currentUserId) || null;
  const onlineCount = users.filter((u) => u.online).length;
  const isCurrentlyBanned =
    currentUser?.banUntil && new Date(currentUser.banUntil).getTime() > Date.now();

  const handleLoginSuccess = ({ fullName, studentId, college, role }) => {
    setLockedIdentity({ studentId, college });

    const newUser = {
      id: `u-${Date.now()}`,
      fullName,
      displayName: fullName,
      studentId,
      college,
      role,
      avatarColor: role === "Admin" ? "bg-amber-500" : "bg-emerald-600",
      bannerTheme:
        role === "Admin"
          ? "from-amber-500 to-orange-700"
          : "from-emerald-600 to-teal-800",
      bio: `Proud Merlion from ${college}.`,
      online: true,
      banUntil: null,
      banReason: ""
    };

    setUsers((prev) => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    setActiveTab("chat");
    setMobileMenuOpen(false);
  };

  const handleSendMessage = (text) => {
    if (!currentUser) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        senderId: currentUser.id,
        senderName: currentUser.displayName,
        senderFullName: currentUser.fullName,
        senderCollege: currentUser.college,
        senderRole: currentUser.role,
        avatarColor: currentUser.avatarColor,
        text,
        timestamp: timeStr
      }
    ]);
  };

  const handleUpdateProfile = ({ displayName, bio, avatarColor, bannerTheme }) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? { ...u, displayName, bio, avatarColor, bannerTheme }
          : u
      )
    );
    setMessages((prev) =>
      prev.map((m) =>
        m.senderId === currentUser.id
          ? { ...m, senderName: displayName, avatarColor }
          : m
      )
    );
  };

  const handleBroadcast = (text) => {
    if (!currentUser) return;
    setActiveAnnouncement({
      text,
      author: currentUser.displayName,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });

    setAdminSentToast(true);
    setTimeout(() => setAdminSentToast(false), 3500);
  };

  const handleReportUser = ({ targetUser, reasons, otherReason }) => {
    if (!currentUser) return;
    setReports((prev) => [
      {
        id: `rep-${Date.now()}`,
        targetId: targetUser.id,
        targetName: targetUser.displayName,
        targetStudentId: targetUser.studentId,
        reporterName: currentUser.displayName,
        reasons,
        otherReason,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      },
      ...prev
    ]);
  };

  const handleSubmitFeedback = (text) => {
    if (!currentUser) return;
    setFeedbackList((prev) => [
      {
        id: `fb-${Date.now()}`,
        author: `${currentUser.displayName} (${currentUser.college})`,
        text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      },
      ...prev
    ]);
  };

  const handleBanUser = (targetUserId, duration, unit, reason) => {
    let multiplierMs = 60 * 1000;
    if (unit === "hours") multiplierMs = 60 * 60 * 1000;
    if (unit === "days") multiplierMs = 24 * 60 * 60 * 1000;

    const banUntilIso = new Date(Date.now() + duration * multiplierMs).toISOString();
    setUsers((prev) =>
      prev.map((u) =>
        u.id === targetUserId
          ? {
              ...u,
              banUntil: banUntilIso,
              banReason: reason || "Community Guidelines Violation"
            }
          : u
      )
    );
  };

  const handleUnbanUser = (targetId) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === targetId ? { ...u, banUntil: null, banReason: "" } : u))
    );
  };

  const handleUpdateStudentId = (targetId, newStudentId) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === targetId ? { ...u, studentId: newStudentId } : u))
    );
    if (currentUser && targetId === currentUser.id) {
      setLockedIdentity((prev) => (prev ? { ...prev, studentId: newStudentId } : prev));
    }
  };

  const handleLogout = () => {
    if (currentUser) {
      const leavingId = currentUser.id;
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
