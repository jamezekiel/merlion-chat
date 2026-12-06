import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageSquare,
  Users,
  User,
  ShieldAlert,
  Megaphone,
  X,
  Menu,
  CheckCircle2,
  Sparkles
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
  DEVICE_TOKEN: "udm_chat_device_token"
};

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function getDeviceToken() {
  let token = localStorage.getItem(STORAGE_KEYS.DEVICE_TOKEN);
  if (!token) {
    token = `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(STORAGE_KEYS.DEVICE_TOKEN, token);
  }
  return token;
}

function mapUserRow(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    displayName: row.display_name,
    studentId: row.student_id,
    blockSection: row.block_section || "",
    college: row.college,
    role: row.role,
    avatarColor: row.avatar_color,
    bannerTheme: row.banner_theme,
    avatarPhoto: row.avatar_photo || "",
    bannerPhoto: row.banner_photo || "",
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
    senderBlockSection: row.sender_block_section || "",
    senderCollege: row.sender_college,
    senderRole: row.sender_role,
    avatarColor: row.avatar_color,
    avatarPhoto: row.avatar_photo || "",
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

function mapPollRow(row) {
  return {
    id: row.id,
    targetAdminId: row.target_admin_id,
    targetAdminName: row.target_admin_name,
    createdById: row.created_by_id || "",
    createdByName: row.created_by_name,
    reasons: Array.isArray(row.reasons) ? row.reasons : [],
    otherReason: row.other_reason || "",
    votesYes: Array.isArray(row.votes_yes) ? row.votes_yes : [],
    votesNo: Array.isArray(row.votes_no) ? row.votes_no : [],
    status: row.status || "open",
    expiresAt: row.expires_at || null,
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

  // Opening "Beta Version" Pop-up State (Centered on launch)
  const [showBetaModal, setShowBetaModal] = useState(true);

  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [reports, setReports] = useState([]);
  const [adminPolls, setAdminPolls] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);

  const [currentUserId, setCurrentUserId] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CURRENT_USER_ID, null)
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
      const [usersRes, msgsRes, reportsRes, pollsRes, fbRes] = await Promise.all([
        supabase.from("users").select("*").order("created_at", { ascending: true }),
        supabase.from("messages").select("*").order("created_at", { ascending: true }),
        supabase.from("reports").select("*").order("created_at", { ascending: false }),
        supabase
          .from("admin_polls")
          .select("*")
          .eq("status", "open")
          .order("created_at", { ascending: false }),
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
      if (pollsRes.data) setAdminPolls(pollsRes.data.map(mapPollRow));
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
        { event: "*", schema: "public", table: "reports" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setReports((prev) =>
              prev.some((r) => r.id === payload.new.id)
                ? prev
                : [mapReportRow(payload.new), ...prev]
            );
          } else if (payload.eventType === "DELETE") {
            setReports((prev) => prev.filter((r) => r.id !== payload.old.id));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "admin_polls" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setAdminPolls((prev) =>
              prev.some((p) => p.id === payload.new.id)
                ? prev
                : [mapPollRow(payload.new), ...prev]
            );
          } else if (payload.eventType === "UPDATE") {
            if (payload.new.status !== "open") {
              setAdminPolls((prev) => prev.filter((p) => p.id !== payload.new.id));
            } else {
              setAdminPolls((prev) =>
                prev.map((p) => (p.id === payload.new.id ? mapPollRow(payload.new) : p))
              );
            }
          } else if (payload.eventType === "DELETE") {
            setAdminPolls((prev) => prev.filter((p) => p.id !== payload.old.id));
          }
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

  const handleLoginSuccess = async ({ fullName, studentId, blockSection, college, role }) => {
    const deviceToken = getDeviceToken();

    const { data: existingSession } = await supabase
      .from("users")
      .select("id")
      .or(`student_id.eq.${studentId},device_token.eq.${deviceToken}`)
      .maybeSingle();

    if (existingSession) {
      return lang === "EN"
        ? "This device or Student ID already has an active account. Please log out first."
        : "May aktibong account na ang device o Student ID na ito. Mag-log out muna.";
    }

    const newId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newUserRow = {
      id: newId,
      full_name: fullName,
      display_name: fullName,
      student_id: studentId,
      device_token: deviceToken,
      block_section: blockSection,
      college,
      role,
      avatar_color: role === "Admin" ? "bg-amber-500" : "bg-emerald-600",
      banner_theme:
        role === "Admin"
          ? "from-amber-500 to-orange-700"
          : "from-emerald-600 to-teal-800",
      avatar_photo: "",
      banner_photo: "",
      bio: `Proud Merlion from ${college} (${blockSection}).`,
      online: true,
      ban_until: null,
      ban_reason: ""
    };

    const { error } = await supabase.from("users").insert(newUserRow);
    if (error) {
      return error.code === "23505"
        ? "This device or Student ID already has an active account."
        : error.message;
    }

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
      sender_block_section: currentUser.blockSection,
      sender_college: currentUser.college,
      sender_role: currentUser.role,
      avatar_color: currentUser.avatarColor,
      avatar_photo: currentUser.avatarPhoto || "",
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

  const handleToggleReaction = async (messageId, reactionKey) => {
    if (!currentUser) return;
    const targetMsg = messages.find((m) => m.id === messageId);
    if (!targetMsg || targetMsg.unsent) return;

    const rawReactions = targetMsg.reactions || {};
    const alreadyHadThisExactReaction =
      Array.isArray(rawReactions[reactionKey]) &&
      rawReactions[reactionKey].includes(currentUser.id);

    const nextReactions = {};
    for (const [key, userIds] of Object.entries(rawReactions)) {
      if (!Array.isArray(userIds)) continue;
      const filtered = userIds.filter((id) => id !== currentUser.id);
      if (filtered.length > 0) {
        nextReactions[key] = filtered;
      }
    }

    if (!alreadyHadThisExactReaction) {
      nextReactions[reactionKey] = [...(nextReactions[reactionKey] || []), currentUser.id];
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, reactions: nextReactions } : m))
    );

    await supabase
      .from("messages")
      .update({ reactions: nextReactions })
      .eq("id", messageId);
  };

  const handleUpdateProfile = async ({
    displayName,
    bio,
    avatarColor,
    bannerTheme,
    avatarPhoto,
    bannerPhoto
  }) => {
    if (!currentUser) return;

    setUsers((prev) =>
      prev.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              displayName,
              bio,
              avatarColor,
              bannerTheme,
              avatarPhoto,
              bannerPhoto
            }
          : u
      )
    );

    setMessages((prev) =>
      prev.map((m) =>
        m.senderId === currentUser.id
          ? {
              ...m,
              senderName: displayName,
              avatarColor,
              avatarPhoto
            }
          : m
      )
    );

    await supabase
      .from("users")
      .update({
        display_name: displayName,
        bio,
        avatar_color: avatarColor,
        banner_theme: bannerTheme,
        avatar_photo: avatarPhoto,
        banner_photo: bannerPhoto
      })
      .eq("id", currentUser.id);

    await supabase
      .from("messages")
      .update({
        sender_name: displayName,
        avatar_color: avatarColor,
        avatar_photo: avatarPhoto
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
    if (!currentUser || targetUser.role === "Admin") return;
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

  const handleDeleteReport = async (reportId) => {
    await supabase.from("reports").delete().eq("id", reportId);
    setReports((prev) => prev.filter((r) => r.id !== reportId));
  };

  const handleStartAdminPoll = async ({ targetAdmin, reasons, otherReason }) => {
    if (!currentUser || targetAdmin.role !== "Admin") return "Invalid Admin target.";
    const expiresAtIso = new Date(Date.now() + 10 * 1000).toISOString();

    const pollRow = {
      id: `poll-${Date.now()}`,
      target_admin_id: targetAdmin.id,
      target_admin_name: targetAdmin.displayName,
      created_by_id: currentUser.id,
      created_by_name: currentUser.displayName,
      reasons: reasons || [],
      other_reason: otherReason || "",
      votes_yes: [currentUser.id],
      votes_no: [],
      status: "open",
      expires_at: expiresAtIso,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    const { error } = await supabase.from("admin_polls").insert(pollRow);
    if (error) {
      return error.message;
    }

    setAdminPolls((prev) =>
      prev.some((p) => p.id === pollRow.id) ? prev : [mapPollRow(pollRow), ...prev]
    );
    return null;
  };

  const handleVoteAdminPoll = async (pollId, voteChoice) => {
    if (!currentUser) return;
    const targetPoll = adminPolls.find((p) => p.id === pollId);
    if (!targetPoll) return;

    const cleanYes = (targetPoll.votesYes || []).filter((id) => id !== currentUser.id);
    const cleanNo = (targetPoll.votesNo || []).filter((id) => id !== currentUser.id);

    const updatedYes = voteChoice === "yes" ? [...cleanYes, currentUser.id] : cleanYes;
    const updatedNo = voteChoice === "no" ? [...cleanNo, currentUser.id] : cleanNo;

    setAdminPolls((prev) =>
      prev.map((p) =>
        p.id === pollId ? { ...p, votesYes: updatedYes, votesNo: updatedNo } : p
      )
    );

    await supabase
      .from("admin_polls")
      .update({ votes_yes: updatedYes, votes_no: updatedNo })
      .eq("id", pollId);
  };

  const handleExpireAdminPoll = useCallback(async (poll) => {
    const { data: latestRow } = await supabase
      .from("admin_polls")
      .select("*")
      .eq("id", poll.id)
      .maybeSingle();

    if (!latestRow || latestRow.status !== "open") {
      setAdminPolls((prev) => prev.filter((p) => p.id !== poll.id));
      return;
    }

    const yesCount = Array.isArray(latestRow.votes_yes) ? latestRow.votes_yes.length : 0;
    const noCount = Array.isArray(latestRow.votes_no) ? latestRow.votes_no.length : 0;
    const shouldBan = yesCount > noCount;

    if (shouldBan) {
      const summary = [
        ...(latestRow.reasons || []),
        ...(latestRow.other_reason ? [latestRow.other_reason] : [])
      ].join(", ");
      const banUntilIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      await supabase
        .from("users")
        .update({
          role: "Member",
          ban_until: banUntilIso,
          ban_reason: `Banned via 10s Community Poll (${yesCount} Yes vs ${noCount} No${
            summary ? ` • ${summary}` : ""
          })`
        })
        .eq("id", latestRow.target_admin_id);
    }

    await supabase
      .from("admin_polls")
      .update({ status: shouldBan ? "banned" : "kept" })
      .eq("id", poll.id);

    setAdminPolls((prev) => prev.filter((p) => p.id !== poll.id));
  }, []);

  const handleResolveAdminPoll = async (poll, shouldBan) => {
    if (!currentUser || currentUser.role !== "Admin") return;
    if (poll.targetAdminId === currentUser.id) return;

    if (shouldBan) {
      const summary = [
        ...(poll.reasons || []),
        ...(poll.otherReason ? [poll.otherReason] : [])
      ].join(", ");
      const banUntilIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
      await supabase
        .from("users")
        .update({
          role: "Member",
          ban_until: banUntilIso,
          ban_reason: `Removed & banned via Community Poll (${summary})`
        })
        .eq("id", poll.targetAdminId);
    }

    await supabase
      .from("admin_polls")
      .update({ status: shouldBan ? "banned" : "dismissed" })
      .eq("id", poll.id);

    setAdminPolls((prev) => prev.filter((p) => p.id !== poll.id));
  };

  const handleSubmitFeedback = async (text) => {
    if (!currentUser) return;
    await supabase.from("feedback").insert({
      id: `fb-${Date.now()}`,
      author: `${currentUser.displayName} (${currentUser.blockSection} • ${currentUser.college})`,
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
      {/* Opening Centered "Beta Version" Pop-up */}
      {showBetaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div
            className={`w-full max-w-sm rounded-2xl border p-6 text-center shadow-2xl ${
              darkMode
                ? "bg-slate-900 border-emerald-500/40 text-white"
                : "bg-white border-emerald-200 text-slate-900"
            }`}
          >
            <div className="mx-auto mb-3 w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>

            <span className="inline-block px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-500/15 text-amber-500 mb-2">
              System Update
            </span>

            <h2 className="text-2xl font-extrabold tracking-tight">
              Beta Version
            </h2>

            <p className="mt-2 text-xs leading-relaxed opacity-75">
              {lang === "EN"
                ? "Welcome to Merlion Sanctuary Chat! Some features are actively being improved—use the Feedback button anytime to share suggestions."
                : "Maligayang pagdating sa Merlion Sanctuary Chat! Patuloy naming pinapaganda ang app—gamitin ang Feedback button para sa inyong mungkahi."}
            </p>

            <button
              type="button"
              onClick={() => setShowBetaModal(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition cursor-pointer"
            >
              {lang === "EN" ? "Continue" : "Magpatuloy"}
            </button>
          </div>
        </div>
      )}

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
                lang={lang}
                t={t}
                currentUser={currentUser}
                users={users}
                messages={messages}
                adminPolls={adminPolls}
                onSendMessage={handleSendMessage}
                onUnsendMessage={handleUnsendMessage}
                onDeleteMessage={handleDeleteMessage}
                onToggleReaction={handleToggleReaction}
                onVoteAdminPoll={handleVoteAdminPoll}
                onExpireAdminPoll={handleExpireAdminPoll}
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
                    adminPolls={adminPolls}
                    onReportUser={handleReportUser}
                    onStartAdminPoll={handleStartAdminPoll}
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
                    adminPolls={adminPolls}
                    feedbackList={feedbackList}
                    onBroadcast={handleBroadcast}
                    onClearAllChat={handleClearAllChat}
                    onDeleteReport={handleDeleteReport}
                    onResolveAdminPoll={handleResolveAdminPoll}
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
